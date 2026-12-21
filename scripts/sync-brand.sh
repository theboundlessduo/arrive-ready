#!/usr/bin/env bash
# Pull the current BoundlessDuo brand files into a site repo.
# Run from the ROOT of the site repo:  bash scripts/sync-brand.sh
set -euo pipefail

RAW="https://raw.githubusercontent.com/theboundlessduo/boundlessduo-brand/main"

mkdir -p assets/css assets/img

curl -fsSL "$RAW/tokens.css"    -o assets/css/tokens.css
curl -fsSL "$RAW/site/main.css" -o assets/css/main.css

for f in favicon-32.png apple-touch-icon-180.png boundlessduo-mark.svg \
         og-night-1200x630.png boundlessduo-avatar-night-256.jpg; do
  curl -fsSL "$RAW/logo/$f" -o "assets/img/$f"
done

echo "Brand files updated. Review 'git diff' before committing."
