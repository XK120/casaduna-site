# Casa Duna website

Static site for casaduna.com. Plain HTML, CSS and images, no build step.

- `index.html`: home page (draft)
- `images/`: photos and plans, resized for the web

Hosted with GitHub Pages, built and deployed by GitHub Actions.

## Editing

Pages live in `src/pages/`, shared pieces (header, footer, inquiry form) in `src/partials/`, styles in `assets/site.css`.
After editing, run `python3 src/build.py` to regenerate the `.html` files in the root, then commit.

- Inquiry form: posts to casadunabaja@gmail.com via FormSubmit. The first submission from the live site sends a one-time activation email to that inbox.
- Availability calendar: `src/fetch_availability.py` reads the public free/busy feed of the Casa Duna rental calendar and saves booked nights to `data/availability.json`. No event names are stored. The GitHub Action in `.github/workflows/deploy.yml` runs it every hour and on every push, then rebuilds and publishes the site. All-day bookings must be set to "Show as: Busy" in Google Calendar to appear.
- Hosting: GitHub Pages, with Source set to "GitHub Actions".
