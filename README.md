# Staywise

Hotel booking management demo

Browse sample rooms, choose dates, calculate stay totals and create/cancel local demo reservations. No payment processing.

## Features
- Responsive single-page interface
- Create and delete records
- Search/filter records
- Persistent browser storage using localStorage
- Resettable sample data
- Accessible labels and live status feedback

## Run locally
No build step or dependencies are required.

1. Clone this repository.
2. Open `index.html` in a modern browser.

For local development, you can also run a static server:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Scope and limitations
This is a functional browser-side MVP. It does not include a hosted backend, multi-user synchronization, authentication, or payment processing. Sample data is fictional and stored only in the current browser.

## Tech
HTML5 · CSS3 · Vanilla JavaScript

## License
MIT
