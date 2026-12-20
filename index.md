---
layout: default
title: Plan less, see more
---

<div class="guide">
  <header class="index-hero">
    <h1>Plan less, see more.</h1>
    <p>Planning a city eats the days before a trip and half the trip itself.
    These guides do that work once, properly, so you can book what matters,
    skip what doesn't, and spend the time on the place instead of the spreadsheet.</p>
    <p>We only write about places we have actually been. Where we haven't, the
    guide says so.</p>
  </header>

  <ul class="guide-list">
    {% assign guides = site.cities | sort: "city" %}
    {% for guide in guides %}
      {% assign data = site.data.cities[guide.city] %}
      {% assign total = 0 %}
      {% for s in data.sections %}{% assign total = total | plus: s.places.size %}{% endfor %}
      <li>
        <a href="{{ guide.url | relative_url }}">
          <span class="guide-list-name">{{ data.title }}</span>
          <span class="guide-list-meta">{{ data.country }} · {{ total }} places · updated {{ data.updated | date: "%B %Y" }}</span>
        </a>
      </li>
    {% endfor %}
  </ul>
</div>
