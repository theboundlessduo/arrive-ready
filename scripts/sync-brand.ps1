# Pull the current BoundlessDuo brand files into a site repo.
# Run from the ROOT of the site repo:  pwsh -File scripts/sync-brand.ps1
$ErrorActionPreference = "Stop"

$raw = "https://raw.githubusercontent.com/theboundlessduo/boundlessduo-brand/main"

New-Item -ItemType Directory -Force -Path assets/css, assets/img | Out-Null

Invoke-WebRequest "$raw/tokens.css"    -OutFile assets/css/tokens.css
Invoke-WebRequest "$raw/site/main.css" -OutFile assets/css/main.css

foreach ($f in @("favicon-32.png","apple-touch-icon-180.png","boundlessduo-mark.svg",
                 "og-night-1200x630.png","boundlessduo-avatar-night.png")) {
  Invoke-WebRequest "$raw/logo/$f" -OutFile "assets/img/$f"
}

Write-Host "Brand files updated. Review 'git diff' before committing."
