source "https://rubygems.org"

# Matches what GitHub Pages runs, so local output equals deployed output.
gem "github-pages", group: :jekyll_plugins

# These must ALSO be listed in _config.yml under `plugins:`. GitHub Pages
# ignores this group - it only loads what _config.yml names.
group :jekyll_plugins do
  gem "jekyll-sitemap"
  gem "jekyll-seo-tag"
end

# Needed on Ruby 3.x
gem "webrick"
