# Shared by run.sh and site.sh: where things are, the code fingerprint, and copying the code.
export MSYS_NO_PATHCONV=1
cd "$(git rev-parse --show-toplevel)" || exit 2

CONTAINER="${PRANELE_CONTAINER:-pranele-crm-frappe-1}"
BENCH="${PRANELE_BENCH:-/home/frappe/bench-data/frappe-bench}"
APP="$BENCH/apps/crm"

# The tree of all code as it is on disk, committed or not, without files git ignores.
# Built in a copy of the index, so staged work is not touched. $1: paths to leave out.
tree() {
	local dir
	dir="$(mktemp -d)"
	command -v cygpath >/dev/null && dir="$(cygpath -m "$dir")"
	cp "$(git rev-parse --git-path index)" "$dir/index"
	GIT_INDEX_FILE="$dir/index" git add -A 2>/dev/null
	if [ "$#" -gt 0 ]; then
		GIT_INDEX_FILE="$dir/index" git rm -r -q --cached --ignore-unmatch -- "$@"
	fi
	GIT_INDEX_FILE="$dir/index" git write-tree
	rm -rf "$dir"
}

# Notes, screen cases and the skills themselves do not change it.
fingerprint() { tree '*.md' docs/pranele .claude | cut -c1-12; }

# State of the container's copy, to see whether somebody changed it there.
copy_state='dir=$(mktemp -d); cp "$(git rev-parse --git-path index)" "$dir/index"
export GIT_INDEX_FILE="$dir/index"; git add -A 2>/dev/null; git write-tree; rm -rf "$dir"'

in_app() { docker exec -i -w "$APP" "$CONTAINER" bash -lc "$1"; }

# Copies this folder's code to the container. $1: --force to overwrite changes made there.
sync_code() {
	local code before
	in_app true 2>/dev/null || { echo "STOP: container $CONTAINER is not running, or has no $APP."; exit 2; }
	before="$(in_app "$copy_state")"
	if [ "${1:-}" != "--force" ] && [ "$before" != "$(in_app 'cat .git/pranele-sync 2>/dev/null')" ]; then
		echo "STOP: the container's copy of the code was changed there. Look at it, then use --force to overwrite:"
		in_app 'git status --short | head -20'
		exit 2
	fi
	code="$(tree)"
	[ -n "$code" ] || { echo "STOP: could not read the code."; exit 2; }
	in_app 'git hash-object frontend/package.json frontend/yarn.lock >/tmp/pranele-packages'
	# Files that are gone here go there too; ignored files such as node_modules stay.
	git ls-tree -r --name-only "$code" | in_app 'sort >/tmp/pranele-files; git -c core.quotePath=true ls-files -co --exclude-standard | sort | comm -23 - /tmp/pranele-files | grep -v "^\"" | xargs -r -d "\n" rm -f --' || exit 2
	set -o pipefail
	git -c core.autocrlf=false archive "$code" | in_app 'tar -xf -' || { echo "STOP: copying the code failed."; exit 2; }
	set +o pipefail
	in_app "$copy_state" | in_app 'cat >.git/pranele-sync'
	in_app 'git hash-object frontend/package.json frontend/yarn.lock | cmp -s - /tmp/pranele-packages' ||
		echo "note    packages changed: run 'yarn install' in $APP/frontend in the container"
}
