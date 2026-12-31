#!/usr/bin/env bash
# Makes a temporary test site with sample data, and deletes it again.
# Usage: site.sh up <name> [extra seed file ...] | site.sh down <name>
# The site is always called tmp-<name>.localhost, so no other site can be touched.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/lib.sh"

PORT="${PRANELE_PORT:-8012}"
DB_ROOT="${PRANELE_DB_ROOT_PASSWORD:-123}"
SEED=docs/pranele/checks/base.seed.py
PERSON=asha@check.example

action="${1:-}"
name="${2:-}"
if ! [[ "$action" =~ ^(up|down)$ && "$name" =~ ^[a-z0-9]{1,20}$ ]]; then
	echo "Usage: site.sh up <name> [extra seed file ...] | site.sh down <name>   (name: a-z and 0-9)"
	exit 2
fi
shift 2
site="tmp-$name.localhost"
proxy="pranele-tmp-$name"
settings="${TMPDIR:-/tmp}/pranele-tmp-$name.env"

in_bench() { docker exec -e CHECK_PASSWORD -e SITE="$site" -e DB_ROOT="$DB_ROOT" -w "$BENCH" "$CONTAINER" bash -lc "$1"; }

# Process numbers of this site's web server. The shell that searches is left out.
server_pids='for f in /proc/[0-9]*/cmdline; do
	pid="${f//[^0-9]/}"
	[ "$pid" = "$$" ] && continue
	case "$(tr "\0" " " <"$f" 2>/dev/null)" in *"--site $SITE serve"*) echo "$pid" ;; esac
done'

down() {
	local left=0 db
	docker stop "$proxy" >/dev/null 2>&1
	in_bench "$server_pids" | while read -r pid; do in_bench "kill $pid 2>/dev/null" </dev/null; done
	db="$(in_bench 'python3 -c "import json,sys; print(json.load(open(sys.argv[1]))[\"db_name\"])" "sites/$SITE/site_config.json" 2>/dev/null')"
	if in_bench '[ -d "sites/$SITE" ]'; then
		in_bench 'bench drop-site "$SITE" --db-root-password "$DB_ROOT" --no-backup --force' >/dev/null 2>&1
	fi
	in_bench 'rm -rf "archived/sites/$SITE"'
	rm -f "$settings"

	# Look instead of trusting the commands above.
	in_bench '[ ! -e "sites/$SITE" ] && [ ! -e "archived/sites/$SITE" ]' || { echo "LEFT: site folder"; left=1; }
	[ -z "$(in_bench "$server_pids")" ] || { echo "LEFT: web server"; left=1; }
	[ -z "$(docker ps -aq -f "name=^$proxy\$")" ] || { echo "LEFT: container $proxy"; left=1; }
	if [ -n "$db" ] && in_bench "mariadb -h mariadb -uroot -p\"\$DB_ROOT\" -Nse 'show databases'" 2>/dev/null | grep -qx "$db"; then
		echo "LEFT: database $db"
		left=1
	fi
	[ "$left" -eq 0 ] && echo "deleted $site, nothing left"
	return "$left"
}

fail() {
	echo "FAILED: $1"
	[ -n "${2:-}" ] && tail -15 "$2"
	down
	exit 1
}

if [ "$action" = down ]; then
	down
	exit
fi

for file in "$SEED" "$@"; do
	[ -f "$file" ] || { echo "STOP: $file does not exist."; exit 2; }
done
in_bench '[ ! -e "sites/$SITE" ]' || { echo "STOP: $site already exists, or $CONTAINER is not running."; exit 2; }
if (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; then
	echo "STOP: port $PORT is in use. Set PRANELE_PORT."
	exit 2
fi
sync_code

# Only letters and digits: a hidden line end from Windows makes every sign-in fail.
CHECK_PASSWORD="$(openssl rand -hex 12 | tr -cd '0-9a-f')"
export CHECK_PASSWORD
logs="$(mktemp -d)"
trap 'rm -rf "$logs"' EXIT

in_app 'cd frontend && NODE_OPTIONS=--max-old-space-size=2048 yarn -s build' >"$logs/build" 2>&1 &
build=$!
in_bench 'apps="--install-app crm"; [ -d apps/pranele_travel ] && apps="$apps --install-app pranele_travel"
	bench new-site "$SITE" --db-root-password "$DB_ROOT" --admin-password "$CHECK_PASSWORD" --mariadb-user-host-login-scope="%" $apps &&
	bench --site "$SITE" set-config allow_tests true && bench --site "$SITE" set-config mute_emails 1' >"$logs/site" 2>&1 ||
	{ wait "$build"; fail "making the site" "$logs/site"; }
wait "$build" || fail "building the frontend" "$logs/build"

ids=""
for file in "$SEED" "$@"; do
	docker exec -i -e CHECK_PASSWORD -w "$BENCH/sites" "$CONTAINER" ../env/bin/python -W ignore - "$site" <"$file" >"$logs/seed" 2>&1 || fail "$file" "$logs/seed"
	ids="$(sed -n 's/^IDS //p' "$logs/seed" | tail -1)"
done

docker exec -d -w "$BENCH" "$CONTAINER" bash -lc "bench --site $site serve --port $PORT --noreload"
network="$(docker inspect -f '{{range $name, $_ := .NetworkSettings.Networks}}{{$name}} {{end}}' "$CONTAINER" | cut -d' ' -f1)"
docker run -d --rm --name "$proxy" --network "$network" -p "127.0.0.1:$PORT:$PORT" alpine/socat \
	"tcp-listen:$PORT,fork,reuseaddr" "tcp:$CONTAINER:$PORT" >"$logs/proxy" 2>&1 || fail "opening port $PORT" "$logs/proxy"

url="http://localhost:$PORT"
curl -s --retry 30 --retry-delay 1 --retry-all-errors "$url/login" >"$logs/page" || fail "the site does not answer"
# One sign-in now, so that a wrong setup is not taken for a fault in the app.
curl -s "$url/api/method/login" --data-urlencode "usr=$PERSON" --data-urlencode "pwd=$CHECK_PASSWORD" >"$logs/login"
grep -q '"full_name"' "$logs/login" || fail "signing in as $PERSON" "$logs/login"

cat >"$settings" <<END
export PRANELE_SITE='$site'
export CHECK_PASSWORD='$CHECK_PASSWORD'
export BASE_URL='$url'
export IDS='$ids'
END
chmod 600 "$settings"
echo "ready    $url/crm   ($site)"
echo "settings source $settings"
echo "delete   bash .claude/skills/pranele-test/scripts/site.sh down $name"
