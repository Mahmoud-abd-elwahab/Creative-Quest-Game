#!/bin/sh
# Builds the standalone shell and zips it with PLAY.md
set -e
npm run build:shell
rm -rf /tmp/cq-play && mkdir -p /tmp/cq-play
cp -r dist/shell/* /tmp/cq-play/
cp PLAY.md /tmp/cq-play/README.md
(cd /tmp/cq-play && zip -qr ../creative-quest-play.zip .)
echo /tmp/creative-quest-play.zip
