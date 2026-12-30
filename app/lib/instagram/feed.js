import {CacheCustom} from '@shopify/hydrogen';
import seedFeed from './seed-feed.json';

const FEED_BRANCH_URL =
  'https://raw.githubusercontent.com/milfordcwm/fizzy-leaf/instagram-feed';
const SEED_IMAGE_BASE = '/img/instagram';
const FEED_CACHE = CacheCustom({
  mode: 'public',
  maxAge: 600,
  staleWhileRevalidate: 3600,
});

export async function loadInstagramFeed(context) {
  const liveFeed = await fetchLiveFeedSafely(context);
  if (liveFeed) return withImageUrls(liveFeed, `${FEED_BRANCH_URL}/img`);
  return withImageUrls(seedFeed, SEED_IMAGE_BASE);
}

async function fetchLiveFeedSafely(context) {
  try {
    return await context.withCache.run(
      {
        cacheKey: ['instagram-feed'],
        cacheStrategy: FEED_CACHE,
        shouldCacheResult: isUsableFeed,
      },
      fetchLiveFeed,
    );
  } catch (error) {
    console.warn('Instagram feed fell back to the bundled copy', error);
    return null;
  }
}

async function fetchLiveFeed() {
  const response = await fetch(`${FEED_BRANCH_URL}/feed.json`);
  if (!response.ok) return null;
  const feed = JSON.parse(await response.text());
  return isUsableFeed(feed) ? feed : null;
}

function isUsableFeed(feed) {
  return Array.isArray(feed?.posts) && feed.posts.length > 0;
}

function withImageUrls(feed, imageBase) {
  return {
    updatedAt: feed.updatedAt,
    profile: {...feed.profile, avatar: `${imageBase}/${feed.profile.avatar}`},
    posts: feed.posts.map((post) => ({
      ...post,
      images: post.images.map((name) => `${imageBase}/${name}`),
    })),
  };
}
