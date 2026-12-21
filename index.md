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
    equally relevant, so none of them are. Three things sort that out, in order
    of how much work they do.

    1. The split below, lived-in versus visited. This is the most useful cut
       because it is about how much the guide KNOWS, which is what a reader is
       really judging. A guide written from living somewhere carries practical
       notes and opinions a week-long trip cannot.
    2. Grouping the visited ones by country, so the five Spanish guides sit
       together instead of scattering through an alphabet.
    3. Search and filters, for readers who already know where they are going.

    The search and filter controls are rendered by guides.js and are absent
    without JavaScript - deliberately, because the full list below is already
    complete, grouped and readable on its own. Nothing here depends on script.
  {%endcomment%}

  <div class="guide-find" data-guide-find hidden></div>

  {% assign guides = site.cities | sort: "city" %}

  {%comment%} Lived in: the deep guides. {%endcomment%}
  {% assign lived = "" | split: "" %}
  {% assign visited = "" | split: "" %}
  {% for guide in guides %}
    {% assign data = site.data.cities[guide.city] %}
    {% if data.we_live_here %}
      {% assign lived = lived | push: guide %}
    {% else %}
      {% assign visited = visited | push: guide %}
    {% endif %}
  {% endfor %}

  {% if lived.size > 0 %}
    <section class="guide-group" aria-labelledby="lived-title">
      <h2 class="part-title" id="lived-title">Where we have lived</h2>
      <p class="guide-group-note">Months of ordinary days, not a long weekend.
      These carry the practical notes too.</p>
      <ul class="guide-list">
        {% for guide in lived %}{% include guide-card.html guide=guide %}{% endfor %}
      </ul>
    </section>
  {% endif %}

  {% if visited.size > 0 %}
    <section class="guide-group" aria-labelledby="visited-title">
      <h2 class="part-title" id="visited-title">Where we have travelled</h2>
      <p class="guide-group-note">Built from our own trip notes — what we booked,
      what it cost, what we would do differently.</p>

      {%comment%} Group by country without needing a plugin: sort, then print a
         heading whenever the country changes. {%endcomment%}
      {% assign by_country = "" | split: "" %}
      {% for guide in visited %}
        {% assign data = site.data.cities[guide.city] %}
        {% assign pair = data.country | append: "|" | append: guide.city %}
        {% assign by_country = by_country | push: pair %}
      {% endfor %}
      {% assign by_country = by_country | sort %}

      {% assign current = "" %}
      {% for pair in by_country %}
        {% assign bits = pair | split: "|" %}
        {% assign country = bits[0] %}
        {% assign slug = bits[1] %}
        {% if country != current %}
          {% unless forloop.first %}</ul>{% endunless %}
          <h3 class="guide-country">{{ country }}</h3>
          <ul class="guide-list">
          {% assign current = country %}
        {% endif %}
        {% for guide in visited %}
          {% if guide.city == slug %}{% include guide-card.html guide=guide %}{% endif %}
        {% endfor %}
        {% if forloop.last %}</ul>{% endif %}
      {% endfor %}
    </section>
  {% endif %}

  <p class="no-matches" data-guide-empty hidden>No guide matches that. Try a
  country, or clear the filters.</p>
</div>
