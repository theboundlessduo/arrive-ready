source "https://rubygems.org"

# Matches what GitHub Pages runs, so local output equals deployed output.
gem "github-pages", group: :jekyll_plugins

group :jekyll_plugins do
  gem "jekyll-feed"
  gem "jekyll-sitemap"
  gem "jekyll-seo-tag"
end

# Needed on Ruby 3.x
gem "webrick"

# Local preview only. Ruby 3.3 ships openssl 3.2.4 as a default gem; without
# this pin Bundler resolves openssl 4.1.0, which needs a C toolchain on
# Windows. GitHub Pages ignores this file when it builds, so this cannot
# change the deployed output.
gem "openssl", "3.2.4"
