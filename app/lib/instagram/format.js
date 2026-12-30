import {useEffect, useState} from 'react';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const THOUSAND = 1000;
const TEN_THOUSAND = 10000;
const MENTION_OR_TAG = /([@#][\w.]+)/g;

export function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), MINUTE);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function timeAgo(isoDate, now) {
  const posted = Date.parse(normalizeOffset(isoDate));
  if (!now) return shortDate(posted);
  const elapsed = Math.max(0, now - posted);
  if (elapsed < MINUTE) return 'just now';
  if (elapsed < HOUR) return plural(Math.floor(elapsed / MINUTE), 'minute');
  if (elapsed < DAY) return plural(Math.floor(elapsed / HOUR), 'hour');
  if (elapsed < WEEK) return plural(Math.floor(elapsed / DAY), 'day');
  if (elapsed < 5 * WEEK) return plural(Math.floor(elapsed / WEEK), 'week');
  return shortDate(posted);
}

export function compactCount(count) {
  if (count < TEN_THOUSAND) return count.toLocaleString('en-US');
  return `${(count / THOUSAND).toFixed(1).replace(/\.0$/, '')}K`;
}

export function captionParts(caption) {
  return caption.split(MENTION_OR_TAG).filter(Boolean).map(toCaptionPart);
}

export function embedUrl(permalink) {
  return `${permalink.replace(/\/?$/, '/')}embed/`;
}

function toCaptionPart(text) {
  const name = text.slice(1).replace(/\.$/, '');
  if (text.startsWith('@')) {
    return {text, href: `https://www.instagram.com/${name}/`};
  }
  if (text.startsWith('#')) {
    return {text, href: `https://www.instagram.com/explore/tags/${name}/`};
  }
  return {text};
}

function plural(amount, unit) {
  return `${amount} ${unit}${amount === 1 ? '' : 's'} ago`;
}

function shortDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Chicago',
  });
}

function normalizeOffset(isoDate) {
  return isoDate.replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
}
