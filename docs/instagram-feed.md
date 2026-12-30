# Instagram feed (homepage)

Replaces the paid Elfsight widget. Free, built into the site.

## How it works
- `app/components/instagram/` draws the profile header, post grid and the post viewer
  (photo swipe, reels play through Instagram's own embed, live "2 hours ago" times).
- `app/lib/instagram/feed.js` runs in the homepage loader. It reads
  `feed.json` from the **`instagram-feed` branch** of this repo
  (`raw.githubusercontent.com/milfordcwm/fizzy-leaf/instagram-feed/feed.json`, cached 10 min)
  and the post images from that branch's `img/` folder.
- If that branch is missing or unreachable, it falls back to the bundled copy:
  `app/lib/instagram/seed-feed.json` + `public/img/instagram/`.

The data branch holds only data (no workflow file), so pushing to it does not
trigger an Oxygen deploy, and the live site picks up new posts without a merge.

## Daily update
Run once a day (a Claude routine in the website-manager channel):

1. Instagram connector `list_recent_posts` (limit 12) → save the JSON as `ig.json`.
2. Buffer `list_posts`, org `6b0ce2595f0630a2fac9f750`, channel `6b0ce2bc8541f09ecbeeec73`,
   status `sent`, `includeMetrics: true`, sorted by `dueAt` desc, `first: 40`
   → save the response as `buffer.json` (`{"edges": [...]}`).
3. Buffer `get_channel` `6b0ce2bc8541f09ecbeeec73` → the `avatar` URL.
4. Check out the `instagram-feed` branch (create it as an orphan branch the first time) and run
   `python3 scripts/instagram-feed/build_feed.py ig.json buffer.json AVATAR_URL <checkout>`
   (needs Pillow: `python3 -m pip install pillow`).
5. If `feed.json` or `img/` changed, commit and push to `instagram-feed` only.

Posts are matched across the two sources by their exact post time. Instagram gives
the list of real feed posts (stories are left out); Buffer gives the full caption,
like count and a permanent thumbnail. Buffer's video file links expire, so reels play
through Instagram's embed instead of a stored video.
