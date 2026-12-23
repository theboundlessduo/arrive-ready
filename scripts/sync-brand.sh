#!/usr/bin/env bash
# Pull the current BoundlessDuo brand files into a site repo.
# Run from the ROOT of the site repo:  bash scripts/sync-brand.sh
#
# NOTE: site/head.html and site/footer.html are NOT pulled. They are starting
# points that each site then edits, so copy them by hand on first setup and
# re-read them when the brand changes.
set -euo pipefail

RAW="https://raw.githubusercontent.com/theboundlessduo/boundlessduo-brand/main"

mkdir -p assets/css assets/img

curl -fsSL "$RAW/tokens.css"    -o assets/css/tokens.css
curl -fsSL "$RAW/site/main.css" -o assets/css/main.css

# Only the readingbook collection needs this one. Harmless to pull either way:
# every rule in it is scoped to [data-collection="readingbook"].
curl -fsSL "$RAW/site/reading.css" -o assets/css/reading.css

for f in favicon-32.png apple-touch-icon-180.png boundlessduo-mark.svg \
         og-night-1200x630.jpg boundlessduo-avatar-night-256.jpg; do
  curl -fsSL "$RAW/logo/$f" -o "assets/img/$f"
done

echo "Brand files updated. Review 'git diff' before committing."
