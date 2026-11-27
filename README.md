# Casa Duna website

Static site for casaduna.com. Plain HTML, CSS and images, no build step.

- `index.html`: home page (draft)
- `images/`: photos and plans, resized for the web

Hosted with GitHub Pages from the `main` branch.

## Editing

Pages live in `src/pages/`, shared pieces (header, footer, inquiry form) in `src/partials/`, styles in `assets/site.css`.
After editing, run `python3 src/build.py` to regenerate the `.html` files in the root, then commit.

- Inquiry form: posts to casadunabaja@gmail.com via FormSubmit. The first submission from the live site sends a one-time activation email to that inbox.
- Availability calendar: paste the public Google Calendar ID into `CALENDAR_ID` in `src/build.py` and rebuild.
