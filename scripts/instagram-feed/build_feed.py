"""Build the homepage Instagram feed from the Instagram and Buffer connectors.

Usage: python3 build_feed.py IG_POSTS.json BUFFER_POSTS.json AVATAR_URL OUT_DIR

IG_POSTS.json: the output of the Instagram connector's list_recent_posts.
BUFFER_POSTS.json: the output of Buffer's list_posts for the Instagram channel
(status sent, includeMetrics true), as {"edges": [...]}.
Writes OUT_DIR/feed.json and OUT_DIR/img/*.webp. Images already in OUT_DIR/img
are kept, so a daily run only downloads new posts.
"""

import io
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image

POST_LIMIT = 12
IMAGE_MAX_WIDTH = 720
AVATAR_SIZE = 240
WEBP_QUALITY = 72
PROFILE = {
    "handle": "fizzy.leaf",
    "name": "Fizzy Leaf",
    "bio": "Sparkling hibiscus tea, made in Middle Tennessee",
    "url": "https://www.instagram.com/fizzy.leaf/",
}
KIND_BY_MEDIA_TYPE = {"VIDEO": "reel", "IMAGE": "image", "CAROUSEL_ALBUM": "carousel"}


def main(ig_path, buffer_path, avatar_url, out_dir):
    out = Path(out_dir)
    (out / "img").mkdir(parents=True, exist_ok=True)
    buffer_by_time = index_buffer_posts(load_json(buffer_path))
    ig_posts = load_json(ig_path)["posts"][:POST_LIMIT]
    posts = [build_post(p, buffer_by_time, out) for p in ig_posts]
    feed = {
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "profile": {**PROFILE, "avatar": save_avatar(avatar_url, out)},
        "posts": [p for p in posts if p["images"]],
    }
    (out / "feed.json").write_text(json.dumps(feed, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {len(feed['posts'])} posts to {out / 'feed.json'}")


def build_post(ig_post, buffer_by_time, out):
    buffer_post = buffer_by_time.get(epoch_seconds(ig_post["created_time"]), {})
    metrics = {m["type"]: m["value"] for m in buffer_post.get("metrics") or []}
    return {
        "id": ig_post["post_id"],
        "kind": KIND_BY_MEDIA_TYPE.get(ig_post["media_type"], "image"),
        "url": ig_post["permalink"],
        "postedAt": ig_post["created_time"],
        "caption": buffer_post.get("text") or ig_post.get("caption") or "",
        "likes": metrics.get("reactions"),
        "comments": ig_post.get("comments_count", metrics.get("comments", 0)),
        "views": metrics.get("views"),
        "images": save_post_images(ig_post["post_id"], buffer_post, out),
    }


def index_buffer_posts(buffer_json):
    nodes = [edge["node"] for edge in buffer_json.get("edges", [])]
    return {epoch_seconds(n["sentAt"]): n for n in nodes if n.get("via") == "network"}


def save_post_images(post_id, buffer_post, out):
    urls = [a.get("thumbnail") or a.get("source") for a in buffer_post.get("assets") or []]
    names = []
    for index, url in enumerate(u for u in urls if u):
        name = f"{post_id}-{index + 1}.webp"
        if save_webp(url, out / "img" / name, IMAGE_MAX_WIDTH):
            names.append(name)
    return names


def save_avatar(url, out):
    name = "avatar.webp"
    save_webp(url, out / "img" / name, AVATAR_SIZE, overwrite=True)
    return name


def save_webp(url, path, max_width, overwrite=False):
    if path.exists() and not overwrite:
        return True
    image = download_image(url)
    if image is None:
        return path.exists()
    if image.width > max_width:
        image = image.resize((max_width, round(image.height * max_width / image.width)), Image.LANCZOS)
    image.convert("RGB").save(path, "WEBP", quality=WEBP_QUALITY, method=6)
    return True


def download_image(url):
    try:
        with urllib.request.urlopen(url, timeout=30) as response:
            return Image.open(io.BytesIO(response.read()))
    except Exception as error:
        print(f"skipped image {url[:80]}: {error}", file=sys.stderr)
        return None


def epoch_seconds(timestamp):
    normalized = timestamp.replace("Z", "+00:00")
    if normalized[-5] in "+-" and normalized[-3] != ":":
        normalized = normalized[:-2] + ":" + normalized[-2:]
    return int(datetime.fromisoformat(normalized).timestamp())


def load_json(path):
    return json.loads(Path(path).read_text())


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(*sys.argv[1:])
