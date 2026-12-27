# NO.1 VILLAN
1. The logo is embedded in index.html and about.html; a copy is in assets/logo.png.
2. Add tested values to sensitivity.json, keyed by the exact model name in phones.json.
3. Add models in phones.json.
4. Preview: `python3 -m http.server`, then open http://localhost:8000
5. GitHub Pages: upload the folder contents, then Settings > Pages > Deploy from a branch.
6. Phones without an entry in sensitivity.json show random, untested starting values (labelled on the site).
