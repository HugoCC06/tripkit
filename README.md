# Tripkit

**One link for the whole group trip.** The plan, polls, packing list and who owes what. Free, no sign-up, works in any browser.

Live: https://hugocc06.github.io/tripkit/
Example trip: https://hugocc06.github.io/tripkit/#/demo

## How it works
- **Frontend:** plain HTML/CSS/JS (`index.html`, `style.css`, `app.js`). No build step. Hosted free on GitHub Pages.
- **Backend:** Supabase (free tier, London region), project `tripkit`.
  - Tables `trips` and `items` are locked down. The browser can only use five functions: `create_trip`, `get_trip`, `update_trip`, `upsert_item`, `delete_item`.
  - Each trip has a 12-character random ID, and only someone with the link can open it.
  - Trips with `readonly: true` in their data (the demo, `lisbon-demo`) reject all edits on the server.
- **Live sync:** every open trip checks for changes every 5 seconds, and changes appear on everyone's screen.
- **Keep-alive:** `.github/workflows/keepalive.yml` pings the database twice a week. Free Supabase projects pause after 7 days with no traffic, and the ping stops that.

## Your metrics (for investors)
In the Supabase dashboard, open SQL Editor and run:

```sql
select public.tk_metrics();
```

It returns total trips, trips created in the last 7 days, active trips, total people and average group size.

## Running costs
£0. GitHub Pages and the Supabase free tier cover roughly the first 50,000 monthly users.
