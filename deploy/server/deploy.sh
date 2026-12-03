#!/bin/bash
# Forced command of the polygoniac-deploy key (authorized_keys `restrict,command=`): the only thing that key can do.
# stdin: a .tar.gz of the built site. The command the client sent: the commit sha, used as the release name.
# The upload may carry the online-play relay in _relay/relay.mjs: it goes to relay-root (never served), and only
# when it changed, so the relay container (which restarts itself on a new file) keeps its rooms otherwise.
# The release is unpacked beside the live one, keeps the previous release's own assets for tabs still open on it,
# and goes live in one symlink swap. The three newest releases stay.
set -euo pipefail
release="${SSH_ORIGINAL_COMMAND:-}"
[[ "$release" =~ ^[0-9a-f]{7,40}$ ]] || { echo "send the commit sha as the command and the site as a .tar.gz on stdin" >&2; exit 2; }
root=/srv/polygoniac/web-root
new="$root/releases/$release"
rm -rf "$new.tmp"; mkdir -p "$new.tmp"
trap 'rm -rf "$new.tmp"' EXIT   # a failed or cut-off upload leaves nothing behind
tar -xzf - -C "$new.tmp" --no-same-owner --no-same-permissions
relay_root=/srv/polygoniac/relay-root
if [ -f "$new.tmp/_relay/relay.mjs" ]; then
  if ! cmp -s "$new.tmp/_relay/relay.mjs" "$relay_root/current/relay.mjs"; then
    mkdir -p "$relay_root/releases/$release"
    cp "$new.tmp/_relay/relay.mjs" "$relay_root/releases/$release/relay.mjs"
    ln -sfn "releases/$release" "$relay_root/current.next"
    mv -Tf "$relay_root/current.next" "$relay_root/current"
    ls -1dt "$relay_root"/releases/*/ | tail -n +4 | xargs -r rm -rf
    echo "relay: $release"
  fi
  rm -rf "$new.tmp/_relay"
fi
rm -rf "$new"; mv "$new.tmp" "$new"
if [ -d "$new/assets" ]; then ls -1 "$new/assets" > "$new/.own-assets"; fi
if [ -f "$root/current/.own-assets" ]; then
  while read -r f; do [ -e "$new/assets/$f" ] || cp -r "$root/current/assets/$f" "$new/assets/"; done < "$root/current/.own-assets"
fi
ln -sfn "releases/$release" "$root/current.next"
mv -Tf "$root/current.next" "$root/current"
ls -1dt "$root"/releases/*/ | tail -n +4 | xargs -r rm -rf
echo "live: $release"
