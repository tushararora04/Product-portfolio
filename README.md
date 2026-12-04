# Tushar Arora — Portfolio

Static portfolio for Tushar Arora, co-founder of [Signal](https://getsig.in) and [storeOS](https://storeos.in).
Plain HTML, CSS and JavaScript: no build step.

Live: https://product-portfolio-psi-smoky.vercel.app

## Preview locally

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`. Opening the files directly (`file://`) will not run the scripts.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Home: particle hero, both startups, case studies, content work, toolbox |
| `signal.html`, `storeos.html` | One page per startup |
| `voice-upi.html`, `mood-to-meal.html` | Product case studies, each with a scripted concept demo |
| `about.html` | Experience, education, skills |
| `styles.css` | All styling; colour and font tokens are at the top |
| `app.js` | Particles, counters, sticker physics, demos |
| `assets/` | Favicon plus the Signal and storeOS marks |

## Updating numbers

Metrics are written straight into the HTML. A figure that counts up also has a
`data-count` attribute, so change both. Search every page, since the same number
appears in several places (for example `400+`).

The storeOS dot grid is drawn in `app.js`: 60 dots, the first 30 highlighted.

## External requests

Fonts come from Google Fonts. The throwable stickers load
[matter-js](https://brm.io/matter-js/) from jsDelivr on mouse devices; without it they
stay as a simple list.
