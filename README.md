# Shubham Giri: portfolio

Source for [iamshubhamg.github.io](https://iamshubhamg.github.io), the personal site of Shubham Giri, Senior Consultant (Technical) working on Allegro ETRM and Salesforce.

## Stack

Static HTML, CSS and JavaScript with no build step, so GitHub Pages serves it as is. Animation libraries are vendored in `assets/vendor/` so the site has no runtime CDN dependency.

| Library | Version | Used for |
| --- | --- | --- |
| [GSAP](https://gsap.com) + ScrollTrigger | 3.13.0 | Intro sequence, scroll reveals, parallax, pinned gallery |
| [Lenis](https://lenis.darkroom.engineering) | 1.1.13 | Smooth scrolling |
| [tsParticles](https://particles.js.org) (slim) | 2.12.0 | Interactive particle network in the hero |

```
index.html               page content, one <section> per part of the page
assets/css/main.css      styles
assets/js/main.js        interactions and animation
assets/img/              profile photo, favicon, gallery
assets/vendor/           third-party libraries
assets/*.pdf             downloadable résumé
```

Visitors who prefer reduced motion get a static version: no preloader, particles, smooth scroll or scroll animations.

## Preview locally

Run `python3 -m http.server` in the repo root and open http://localhost:8000.

Tech logos come from [Devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0).
