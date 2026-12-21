#!/usr/bin/env ruby
# frozen_string_literal: true

# Checks every external link in the city data.
#
#   ruby scripts/check-links.rb            # all cities
#   ruby scripts/check-links.rb barcelona  # one city
#
# Ruby, not a shell script, because Jekyll already makes Ruby a hard dependency
# of this repo and the same file then runs on Windows and everywhere else. A
# bash/PowerShell pair would be two copies to keep in step, which is exactly how
# sync-brand.sh and sync-brand.ps1 drifted.
#
# Link rot is the real maintenance cost of a travel guide: a timetable moves,
# an operator rebrands, a tourist board reorganises its site, and the guide goes
# on looking confident while sending people nowhere. Run this before a release.
#
# NOTE ON 403 AND 429. Tripadvisor, GetYourGuide, Wikitravel and friends block
# anything that looks automated. That is NOT a broken link, and the script says
# so rather than crying wolf - those come back under BLOCKED and need a glance
# in a real browser. Only 404 and 410 are reported as dead.

require "date"
require "yaml"
require "net/http"
require "uri"
require "set"

ROOT = File.expand_path("..", __dir__)
WANTED = ARGV.reject { |a| a.start_with?("-") }

# Generic, and honest about being a checker. Deliberately carries no contact
# address: this repo's owner is not advertised to every site on the list.
AGENT = "ArriveReady-link-check/1.0 (+https://theboundlessduo.github.io/arrive-ready/)"

MAX_REDIRECTS = 5
TIMEOUT = 15
THREADS = 6

# Walks the parsed YAML and yields every string that looks like a URL, with a
# breadcrumb of where it was found, so a failure names the place to go and fix.
def harvest(node, trail, out)
  case node
  when Hash
    node.each do |k, v|
      label = node["name"] || node["title"] || k
      harvest(v, k == "url" ? trail : trail + [label.to_s], out)
    end
  when Array
    node.each { |v| harvest(v, trail, out) }
  when String
    out << [node, trail.join(" > ")] if node.start_with?("http://", "https://")
  end
end

def fetch(url, redirects = 0)
  return [:loop, "too many redirects"] if redirects > MAX_REDIRECTS

  uri = URI.parse(url)
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = uri.scheme == "https"
  http.open_timeout = TIMEOUT
  http.read_timeout = TIMEOUT

  # HEAD first - cheaper, and polite. Plenty of sites mishandle it, so anything
  # that is not a clean answer gets retried as a GET before being believed.
  res = http.request(Net::HTTP::Head.new(uri.request_uri, "User-Agent" => AGENT))
  if res.code.to_i >= 400 || res.code.to_i.zero?
    res = http.request(Net::HTTP::Get.new(uri.request_uri, "User-Agent" => AGENT))
  end

  code = res.code.to_i
  if [301, 302, 303, 307, 308].include?(code) && res["location"]
    target = URI.join(url, res["location"]).to_s
    return fetch(target, redirects + 1)
  end

  [code, res.message]
rescue StandardError => e
  [:error, e.class.name]
end

files =
  Dir[File.join(ROOT, "_data", "cities", "*.yml")].select do |f|
    WANTED.empty? || WANTED.include?(File.basename(f, ".yml"))
  end

abort "No city data matched #{WANTED.join(', ')}" if files.empty?

links = []
files.each do |f|
  found = []
  # permitted_classes: the city files carry an `updated:` date.
  data = YAML.safe_load_file(f, permitted_classes: [Date])
  harvest(data, [File.basename(f, ".yml")], found)
  links.concat(found)
end

# Same URL can appear in two cities; check it once, report every place it sits.
by_url = links.group_by(&:first).transform_values { |v| v.map(&:last) }
puts "Checking #{by_url.size} unique links from #{files.size} city file(s)..."
puts

results = {}
mutex = Mutex.new
queue = by_url.keys.dup

workers = Array.new(THREADS) do
  Thread.new do
    loop do
      url = mutex.synchronize { queue.shift }
      break unless url

      outcome = fetch(url)
      mutex.synchronize { results[url] = outcome }
    end
  end
end
workers.each(&:join)

dead = []
blocked = []
odd = []

results.each do |url, (code, msg)|
  where = by_url[url]
  case code
  when Integer
    if code.between?(200, 299) then next
    elsif [403, 429, 503].include?(code) then blocked << [url, code, msg, where]
    elsif [404, 410].include?(code) then dead << [url, code, msg, where]
    else odd << [url, code, msg, where]
    end
  else
    odd << [url, code, msg, where]
  end
end

def report(title, rows)
  return if rows.empty?

  puts title
  rows.each do |url, code, msg, where|
    puts "  #{code} #{msg}"
    puts "      #{url}"
    where.each { |w| puts "      in: #{w}" }
  end
  puts
end

ok = results.size - dead.size - blocked.size - odd.size
report("DEAD - fix these:", dead)
report("UNREACHABLE - network or TLS trouble, worth a second run:", odd)
report("BLOCKED - bot protection, not necessarily broken. Check by hand:", blocked)

puts "#{ok} ok, #{dead.size} dead, #{odd.size} unreachable, #{blocked.size} blocked"

# Only genuine rot fails the run. Bot blocks would make this useless in CI.
exit(dead.empty? ? 0 : 1)
