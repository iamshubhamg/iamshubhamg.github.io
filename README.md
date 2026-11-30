# Shubham Giri: portfolio

Source for [iamshubhamg.github.io](https://iamshubhamg.github.io), the personal site of Shubham Giri, Senior Consultant (Technical) working on Allegro ETRM and Salesforce.

## Stack

Plain HTML, CSS and JavaScript with no build step, so GitHub Pages serves it as is.

```
index.html               page content
assets/css/main.css      styles, light and dark themes
assets/js/main.js        nav, theme toggle, scroll reveal, gallery lightbox
assets/img/              profile photo, favicon, gallery
assets/*.pdf             downloadable résumé
```

## Updating content

Everything lives in `index.html`, one `<section>` per part of the page. To preview locally, run `python3 -m http.server` in the repo root and open http://localhost:8000.
