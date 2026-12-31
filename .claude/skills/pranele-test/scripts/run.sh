#!/usr/bin/env bash
# Copies the code to the container, runs the automatic checks and prints one line per check.
# Usage: run.sh [--force] [--only <test file> | --build] | run.sh --fingerprint
set -u
here="$(cd "$(dirname "$0")" && pwd)"
. "$here/lib.sh"

mode=all force="" only=""
while [ "$#" -gt 0 ]; do
	case "$1" in
	--fingerprint) fingerprint; exit ;;
	--force) force=--force ;;
	--build) mode=build ;;
	--only) mode=only; only="${2:-}"; shift ;;
	*) echo "Unknown option: $1"; exit 2 ;;
	esac
	shift
done
if [ "$mode" = only ] && ! [[ "$only" =~ ^tests/[A-Za-z0-9_./-]+$ ]]; then
	echo "Give a test file, for example tests/unit/praneleNavigation.test.js"
	exit 2
fi

base="$(git merge-base origin/main HEAD)" || exit 2
before="$(fingerprint)"
sync_code $force
logs="$(mktemp -d)"
trap 'rm -rf "$logs"' EXIT
failed=0

# Changed files under $1 that end in $2, as paths from there.
changed() {
	{ git diff --name-only --diff-filter=d "$base" -- "$1"; git ls-files -o --exclude-standard -- "$1"; } |
		sort -u | grep -E "\.($2)\$" | sed "s#^$1##"
}

report() {
	local name="$1" code="$2" info
	info="$(sed 's/\x1b\[[0-9;]*m//g' "$logs/$name" | grep -ohE 'Tests +[0-9].*|Ran [0-9]+ tests?|[0-9]+ files? checked|not needed.*' | tail -1)"
	if [ "$code" -eq 0 ]; then
		echo "passed  $name  $info"
	else
		failed=1
		echo "FAILED  $name"
		tail -40 "$logs/$name"
	fi
}

# $1: name, $2: command that takes files, the rest: files.
on_files() {
	local name="$1" command="$2"
	shift 2
	if [ "$#" -eq 0 ]; then echo "not needed: no file changed"; return 0; fi
	printf '%s\n' "$@" | in_app "cd frontend && xargs -d '\n' $command" && echo "$# files checked"
}

run() { local name="$1"; shift; "$@" >"$logs/$name" 2>&1; report "$name" $?; }
build() { in_app 'cd frontend && NODE_OPTIONS=--max-old-space-size=2048 yarn -s build'; }
unit() { in_app "cd frontend && npx vitest run --maxWorkers=4 $only"; }

if [ "$mode" = only ]; then
	run unit unit
	exit "$failed"
elif [ "$mode" = build ]; then
	run build build
	exit "$failed"
fi

# CI lints src only: the tests use names that are not known to ESLint.
mapfile -t code < <(changed frontend/src/ 'js|ts|vue' | sed 's#^#src/#')
mapfile -t styled < <(changed frontend/ 'js|ts|vue|css|scss|html|json')
names=(eslint oxlint format unit)
# The versions CI and .pre-commit-config.yaml use.
on_files eslint 'npx eslint --quiet' "${code[@]}" >"$logs/eslint" 2>&1 & pids=($!)
on_files oxlint 'npx --yes oxlint@1.50.0 --quiet' "${code[@]}" >"$logs/oxlint" 2>&1 & pids+=($!)
on_files format 'npx --yes prettier@3.2.5 --check' "${styled[@]}" >"$logs/format" 2>&1 & pids+=($!)
unit >"$logs/unit" 2>&1 & pids+=($!)
for i in "${!pids[@]}"; do
	wait "${pids[$i]}"
	report "${names[$i]}" $?
done
# Alone, because it needs a lot of memory.
run build build

if [ -n "$(changed crm/ 'py|json')" ]; then
	site="${PRANELE_SITE:-}"
	if [[ "$site" =~ ^tmp-[a-z0-9]+\.localhost$ ]]; then
		in_app "cd $BENCH && bench --site $site run-tests --lightmode --app crm" >"$logs/server" 2>&1
		result=$?
		grep -qE 'Ran [1-9][0-9]* test' "$logs/server" || result=1
		report server "$result"
	else
		failed=1
		echo "FAILED  server  files in crm/ changed: make a test site with site.sh and source its settings"
	fi
else
	echo "passed  server  not needed: nothing in crm/ changed"
fi

after="$(fingerprint)"
if [ "$before" != "$after" ]; then
	echo "STOP: the code changed while the checks ran. Run them again."
	exit 1
fi
echo "code    $after"
exit "$failed"
