# Bellavita — Italian Table

An original, fictional restaurant website built as a portfolio demonstration. No package installation, API keys, or network dependencies are required.

## Run locally

Open `dist/index.html` in a browser, or serve the folder:

```bash
cd dist
python3 -m http.server 8080
```

Open http://localhost:8080.

## Features
- Responsive English-language restaurant presentation
- Photo gallery with keyboard navigation
- Four interactive menu categories and printer-friendly complete menu
- Keyboard-accessible tabs, mobile navigation, modal reservation workflow
- Date validation, Monday closure, party sizes and time options
- Local demonstration confirmation; no actual restaurant, booking service, payment or data transmission
- Original generated photography and self-hosted OFL fonts

Deploy the contents of `dist/` to any static hosting provider. Fonts and images are local. Style and layout are in `styles.css`, menu and reservation logic in `app.js`. Font licenses are included in assets.

## Production integration
A real restaurant would connect the reservation form to an authenticated availability and booking backend, add actual business details and privacy terms, and verify menu pricing, hours and allergen declarations.
