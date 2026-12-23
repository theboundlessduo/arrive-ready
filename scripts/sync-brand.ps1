# Pull the current BoundlessDuo brand files into a site repo.
# Run from the ROOT of the site repo:  powershell -File scripts/sync-brand.ps1
#
# NOTE: site/head.html and site/footer.html are NOT pulled. They are starting
# points that each site then edits, so copy them by hand on first setup and
# re-read them when the brand changes.
$ErrorActionPreference = "Stop"

$raw = "https://raw.githubusercontent.com/theboundlessduo/boundlessduo-brand/main"

New-Item -ItemType Directory -Force -Path assets/css, assets/img | Out-Null

Invoke-WebRequest "$raw/tokens.css"    -OutFile assets/css/tokens.css
Invoke-WebRequest "$raw/site/main.css" -OutFile assets/css/main.css

# Only the readingbook collection needs this one. Harmless to pull either way:
# every rule in it is scoped to [data-collection="readingbook"].
Invoke-WebRequest "$raw/site/reading.css" -OutFile assets/css/reading.css

foreach ($f in @("favicon-32.png","apple-touch-icon-180.png","boundlessduo-mark.svg",
                 "og-night-1200x630.jpg","boundlessduo-avatar-night-256.jpg")) {
  Invoke-WebRequest "$raw/logo/$f" -OutFile "assets/img/$f"
}

Write-Host "Brand files updated. Review 'git diff' before committing."
