import {useEffect} from 'react';
import {PostMedia} from './PostMedia';
import {ChevronIcon, CloseIcon, CommentIcon, HeartIcon} from './icons';
import {
  captionParts,
  compactCount,
  timeAgo,
  useNow,
} from '~/lib/instagram/format';

export function InstagramLightbox({feed, index, onChangeIndex, onClose}) {
  const post = feed.posts[index];
  const lastIndex = feed.posts.length - 1;
  const showPrevious = () => onChangeIndex(Math.max(0, index - 1));
  const showNext = () => onChangeIndex(Math.min(lastIndex, index + 1));
  useLightboxKeys({onClose, showPrevious, showNext});
  useBodyScrollLock();

  return (
    <div
      className="ig-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Instagram post"
    >
      <button
        type="button"
        className="ig-lightbox-backdrop"
        aria-label="Close"
        onClick={onClose}
      />
      <button
        type="button"
        className="ig-close"
        onClick={onClose}
        aria-label="Close"
      >
        <CloseIcon />
      </button>
      {index > 0 && (
        <button
          type="button"
          className="ig-step ig-step--previous"
          onClick={showPrevious}
          aria-label="Previous post"
        >
          <ChevronIcon direction="left" />
        </button>
      )}
      <article className="ig-dialog">
        <PostMedia key={post.id} post={post} />
        <PostDetails post={post} profile={feed.profile} />
      </article>
      {index < lastIndex && (
        <button
          type="button"
          className="ig-step ig-step--next"
          onClick={showNext}
          aria-label="Next post"
        >
          <ChevronIcon direction="right" />
        </button>
      )}
    </div>
  );
}

function PostDetails({post, profile}) {
  const now = useNow();
  return (
    <div className="ig-details">
      <header className="ig-details-head">
        <img src={profile.avatar} alt="" width="36" height="36" />
        <a href={profile.url} target="_blank" rel="noreferrer">
          {profile.handle}
        </a>
      </header>
      <p className="ig-caption">
        {captionParts(post.caption).map((part, partIndex) =>
          part.href ? (
            <a
              key={partIndex}
              href={part.href}
              target="_blank"
              rel="noreferrer"
            >
              {part.text}
            </a>
          ) : (
            <span key={partIndex}>{part.text}</span>
          ),
        )}
      </p>
      <footer className="ig-details-foot">
        <div className="ig-stats">
          {post.likes != null && (
            <span>
              <HeartIcon /> {compactCount(post.likes)} likes
            </span>
          )}
          <span>
            <CommentIcon /> {compactCount(post.comments)} comments
          </span>
        </div>
        <time dateTime={post.postedAt} className="ig-time">
          {timeAgo(post.postedAt, now)}
        </time>
        <a
          className="btn btn-primary ig-open"
          href={post.url}
          target="_blank"
          rel="noreferrer"
        >
          Like or comment on Instagram
        </a>
      </footer>
    </div>
  );
}

function useLightboxKeys({onClose, showPrevious, showNext}) {
  useEffect(() => {
    const actions = {
      Escape: onClose,
      ArrowLeft: showPrevious,
      ArrowRight: showNext,
    };
    const handleKey = (event) => actions[event.key]?.();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, showPrevious, showNext]);
}

function useBodyScrollLock() {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);
}
