#!/usr/bin/env bash
# Lint only the files changed relative to a base commit, so existing lint
# debt elsewhere doesn't fail CI.
#
# Usage: lint-changed.sh <app-dir> <base-sha> <path-regex>
#   app-dir     e.g. receipt-tracker-backend (eslint runs from there)
#   base-sha    commit to diff against (merge-base with HEAD is used)
#   path-regex  extended regex, matched against paths relative to app-dir
set -euo pipefail

app_dir=$1
base=$2
pattern=$3

# New branch pushes send an all-zero "before", and force pushes can send a
# commit that's no longer in history. Fall back to the default branch.
if [[ -z "$base" || "$base" =~ ^0+$ ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  base=origin/${DEFAULT_BRANCH:-main}
fi
merge_base=$(git merge-base "$base" HEAD)

files=()
while IFS= read -r f; do
  rel=${f#"$app_dir"/}
  [[ "$rel" =~ $pattern ]] && files+=("$rel")
done < <(git diff --name-only --diff-filter=ACMR "$merge_base" HEAD -- "$app_dir")

if [[ ${#files[@]} -eq 0 ]]; then
  echo "No lintable files changed in $app_dir since ${merge_base:0:7}."
  exit 0
fi

echo "Linting ${#files[@]} changed file(s) in $app_dir since ${merge_base:0:7}:"
printf '  %s\n' "${files[@]}"
cd "$app_dir"
npx eslint --no-warn-ignored "${files[@]}"
