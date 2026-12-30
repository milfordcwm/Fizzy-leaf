export function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.5 3 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.9 0 6 4 4.5 7.4C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

export function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <path d="M20.7 16.6A9 9 0 1 0 17 20.3L21.5 21.5z" />
    </svg>
  );
}

export function ReelIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <path d="M2.5 8h19M9 2.5 12 8M15 2.5 18 8M10 11.5v6l5-3z" />
    </svg>
  );
}

export function CarouselIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <rect x="6.5" y="6.5" width="14" height="14" rx="2.5" />
      <path d="M17.5 3.5h-12a2 2 0 0 0-2 2v12" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="ig-icon ig-icon--fill"
    >
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

export function ChevronIcon({direction}) {
  const path = direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7';
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <path d={path} />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ig-icon">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.6" className="ig-icon--fill" />
    </svg>
  );
}
