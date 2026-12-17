import {useEffect, useState} from 'react';
import {Link} from 'react-router';

const DISMISSED_KEY = 'fizzy-local-delivery-dismissed';

export function LocalDeliveryPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => setVisible(!wasDismissed()), []);

  if (!visible) return null;

  return (
    <div className="local-prompt" role="region" aria-label="Local delivery">
      <button
        type="button"
        className="local-prompt-close"
        aria-label="Close"
        onClick={() => {
          rememberDismissal();
          setVisible(false);
        }}
      >
        &times;
      </button>
      <p className="local-prompt-title">Hey, looks like you&apos;re nearby!</p>
      <p>
        Within 30 miles of College Grove? Subscribe and I&apos;ll drop off a
        12-pack for $29.99 a month, with no delivery fee.
      </p>
      <p>
        Just want it once? Choose local delivery at checkout. It&apos;s free, at
        the regular price.
      </p>
      <Link to="/delivery" className="btn btn-primary">
        See the $29.99 subscription
      </Link>
    </div>
  );
}

function wasDismissed() {
  try {
    return window.sessionStorage.getItem(DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.sessionStorage.setItem(DISMISSED_KEY, 'true');
  } catch (error) {
    ignoreStorageFailure(error);
  }
}

function ignoreStorageFailure() {}
