#!/usr/bin/env bash
set -euo pipefail

# Use the same pinned release on every runner. The official redirector can
# choose another mirror when download.blender.org rejects a hosted runner.
apex_archive='blender-4.5.9-linux-x64.tar.xz'
apex_release='/tmp/apex-blender-release'
mkdir -p "$apex_release"
cd "$apex_release"
for apex_base in \
  'https://mirror.blender.org/release/Blender4.5' \
  'https://download.blender.org/release/Blender4.5' \
  'https://mirror.clarkson.edu/blender/release/Blender4.5'; do
  if curl --fail --silent --show-error --location --retry 2 --connect-timeout 20 --max-time 300 \
      "$apex_base/$apex_archive" -o "$apex_archive" \
    && curl --fail --silent --show-error --location --retry 2 --connect-timeout 20 --max-time 30 \
      "$apex_base/blender-4.5.9.sha256" -o checksums.sha256; then
    awk -v file="$apex_archive" '$2 == file || $2 == "*"file {print}' checksums.sha256 > selected.sha256
    if test -s selected.sha256 && sha256sum --check selected.sha256; then
      tar -xJf "$apex_archive" -C /tmp
      /tmp/blender-4.5.9-linux-x64/blender --version
      exit 0
    fi
  fi
done
echo 'Unable to obtain a verified Blender 4.5.9 release from its official mirrors.' >&2
exit 1
