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

  {%comment%}
    FINDING A GUIDE.

    A flat list works at two guides and falls apart at twenty: every entry looks
    equally relevant, so none of them are. Two things sort that out.

    1. Grouping by country, so the five Spanish guides sit together instead of
       scattering through an alphabet. Each country group carries one accent
       from the design system, cycling through the five pairs, so the page
       reads as groups at a glance rather than as one long ruled list.
    2. Search and filters, for readers who already know where they are going.

    There used to be a lived-in / visited split above this. It is gone: it
    asked the reader to care about our biography before it would show them a
    city, and the guides already say which they are on their own pages. The
    country grouping is the cut that helps someone find a guide.

    The search and filter controls are rendered by guides.js and are absent
    without JavaScript - deliberately, because the full list below is already
    complete, grouped and readable on its own. Nothing here depends on script.
  {%endcomment%}

  <div class="guide-find" data-guide-find hidden></div>

  {%comment%} Group by country without needing a plugin: build "country|slug"
     pairs, sort, then print a heading whenever the country changes. {%endcomment%}
  {% assign by_country = "" | split: "" %}
  {% for guide in site.cities %}
    {% assign data = site.data.cities[guide.city] %}
    {% assign pair = data.country | append: "|" | append: guide.city %}
    {% assign by_country = by_country | push: pair %}
  {% endfor %}
  {% assign by_country = by_country | sort %}

  {% assign current = "" %}
  {% assign group_index = 0 %}
  {% for pair in by_country %}
    {% assign bits = pair | split: "|" %}
    {% assign country = bits[0] %}
    {% assign slug = bits[1] %}
    {% if country != current %}
      {% unless forloop.first %}</ul>{% endunless %}
      {%comment%} Five accent pairs, cycled. Seven countries at the moment, so
         the cycle repeats before it runs out - but 7 over 5 never puts the
         same accent on two adjacent groups, which is the only thing the
         colour has to do. {%endcomment%}
      {% assign tone = group_index | modulo: 5 %}
      <h3 class="guide-country" data-tone="{{ tone }}">{{ country }}</h3>
      <ul class="guide-list" data-tone="{{ tone }}">
      {% assign current = country %}
      {% assign group_index = group_index | plus: 1 %}
    {% endif %}
    {% for guide in site.cities %}
      {% if guide.city == slug %}{% include guide-card.html guide=guide %}{% endif %}
    {% endfor %}
    {% if forloop.last %}</ul>{% endif %}
  {% endfor %}

  <p class="no-matches" data-guide-empty hidden>No guide matches that. Try a
  country, or clear the filters.</p>
</div>
