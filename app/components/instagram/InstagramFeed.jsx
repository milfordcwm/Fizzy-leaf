import {useState} from 'react';
import {InstagramLightbox} from './InstagramLightbox';
import {
  CarouselIcon,
  CommentIcon,
  HeartIcon,
  InstagramGlyph,
  ReelIcon,
} from './icons';
import {compactCount} from '~/lib/instagram/format';

export function InstagramFeed({feed}) {
  const [openIndex, setOpenIndex] = useState(null);
  if (!feed?.posts?.length) return null;

  return (
    <div className="ig-feed">
      <ProfileHeader profile={feed.profile} />
      <ul className="ig-grid">
        {feed.posts.map((post, index) => (
          <li key={post.id}>
            <PostTile post={post} onOpen={() => setOpenIndex(index)} />
          </li>
        ))}
      </ul>
      <a
        className="btn btn-outline ig-more"
        href={feed.profile.url}
        target="_blank"
        rel="noreferrer"
      >
        See more on Instagram
      </a>
      {openIndex !== null && (
        <InstagramLightbox
          feed={feed}
          index={openIndex}
          onChangeIndex={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}

function ProfileHeader({profile}) {
  return (
    <div className="ig-profile">
      <a
        className="ig-avatar"
        href={profile.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${profile.name} on Instagram`}
      >
        <img src={profile.avatar} alt="" width="80" height="80" />
      </a>
      <div className="ig-profile-text">
        <a
          className="ig-handle"
          href={profile.url}
          target="_blank"
          rel="noreferrer"
        >
          <InstagramGlyph />@{profile.handle}
        </a>
        <p className="ig-bio">{profile.bio}</p>
      </div>
      <a
        className="btn btn-primary ig-follow"
        href={profile.url}
        target="_blank"
        rel="noreferrer"
      >
        Follow
      </a>
    </div>
  );
}

function PostTile({post, onOpen}) {
  return (
    <button
      type="button"
      className="ig-tile"
      onClick={onOpen}
      aria-label={`Open post: ${post.caption.slice(0, 80) || 'Instagram post'}`}
    >
      <img src={post.images[0]} alt="" loading="lazy" decoding="async" />
      <KindBadge kind={post.kind} />
      <span className="ig-tile-overlay">
        {post.likes != null && (
          <span>
            <HeartIcon /> {compactCount(post.likes)}
          </span>
        )}
        <span>
          <CommentIcon /> {compactCount(post.comments)}
        </span>
      </span>
    </button>
  );
}

function KindBadge({kind}) {
  if (kind === 'reel') {
    return (
      <span className="ig-badge">
        <ReelIcon />
      </span>
    );
  }
  if (kind === 'carousel') {
    return (
      <span className="ig-badge">
        <CarouselIcon />
      </span>
    );
  }
  return null;
}
