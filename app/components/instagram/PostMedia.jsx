import {useRef, useState} from 'react';
import {ChevronIcon, PlayIcon} from './icons';
import {embedUrl} from '~/lib/instagram/format';

const SWIPE_DISTANCE = 40;

export function PostMedia({post}) {
  if (post.kind === 'reel') return <ReelPlayer post={post} />;
  return <ImageSlides images={post.images} />;
}

function ReelPlayer({post}) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <div className="ig-media ig-media--reel">
        <iframe
          src={embedUrl(post.url)}
          title="Instagram reel"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }
  return (
    <div className="ig-media ig-media--reel">
      <img src={post.images[0]} alt="" />
      <button
        type="button"
        className="ig-play"
        onClick={() => setPlaying(true)}
        aria-label="Play reel"
      >
        <PlayIcon />
      </button>
    </div>
  );
}

function ImageSlides({images}) {
  const [slide, setSlide] = useState(0);
  const swipeHandlers = useSwipe({
    onLeft: () =>
      setSlide((current) => Math.min(images.length - 1, current + 1)),
    onRight: () => setSlide((current) => Math.max(0, current - 1)),
  });

  return (
    <div className="ig-media" {...swipeHandlers}>
      <div
        className="ig-slides"
        style={{transform: `translateX(-${slide * 100}%)`}}
      >
        {images.map((src) => (
          <img key={src} src={src} alt="" draggable="false" />
        ))}
      </div>
      {images.length > 1 && (
        <SlideControls
          count={images.length}
          slide={slide}
          onChange={setSlide}
        />
      )}
    </div>
  );
}

function SlideControls({count, slide, onChange}) {
  return (
    <>
      {slide > 0 && (
        <button
          type="button"
          className="ig-slide-step ig-slide-step--previous"
          onClick={() => onChange(slide - 1)}
          aria-label="Previous photo"
        >
          <ChevronIcon direction="left" />
        </button>
      )}
      {slide < count - 1 && (
        <button
          type="button"
          className="ig-slide-step ig-slide-step--next"
          onClick={() => onChange(slide + 1)}
          aria-label="Next photo"
        >
          <ChevronIcon direction="right" />
        </button>
      )}
      <div className="ig-dots" aria-hidden="true">
        {Array.from({length: count}, (_, dot) => (
          <span key={dot} className={dot === slide ? 'is-active' : undefined} />
        ))}
      </div>
    </>
  );
}

function useSwipe({onLeft, onRight}) {
  const startX = useRef(null);
  return {
    onTouchStart: (event) => {
      startX.current = event.touches[0].clientX;
    },
    onTouchEnd: (event) => {
      if (startX.current === null) return;
      const distance = event.changedTouches[0].clientX - startX.current;
      startX.current = null;
      if (distance < -SWIPE_DISTANCE) onLeft();
      if (distance > SWIPE_DISTANCE) onRight();
    },
  };
}
