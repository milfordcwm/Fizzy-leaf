import {DeliveryChecker} from '~/components/DeliveryChecker';
import {LocalSubscriptionBuy} from '~/components/LocalSubscriptionBuy';
import {checkDeliveryAddress} from '~/lib/deliveryGeo';
import {logInfo, logWarn} from '~/lib/log';
import {Link} from 'react-router';

export const meta = () => {
  return [{title: 'Local Delivery · Fizzy Leaf'}];
};

export async function action({request}) {
  const formData = await request.formData();
  if (formData.get('intent') !== 'check-address') {
    logWarn('delivery', 'action ignored — unknown intent', {
      intent: formData.get('intent'),
    });
    return {status: 'failed'};
  }
  const result = await checkDeliveryAddress(String(formData.get('address') || ''));
  logInfo('delivery', 'check result', {
    status: result.status,
    miles: result.miles,
    precision: result.hit?.precision,
    zip: result.hit?.zip,
  });
  return result;
}

export default function DeliveryPage() {
  return (
    <section className="section delivery-section">
      <div className="container">
        <div className="delivery-layout">
          <div className="delivery-info">
            <span className="eyebrow">Middle Tennessee</span>
            <h2>Local Delivery</h2>
            <p className="lead">
              If you live within 30 miles of College Grove (about a 30-minute
              drive), I&apos;ll drop Fizzy Leaf off at your door. Check your
              address, then subscribe to a 12 or 24 pack right here.
            </p>
            <LocalSubscriptionBuy />
            <p className="delivery-note">
              Delivery is free, and checkout only accepts addresses inside the
              30-mile area. Want a 48 pack for $110 a month? Send me an inquiry
              after the address check.
            </p>
            <p className="delivery-note">
              <strong>Just want it once?</strong> Order from the{' '}
              <Link to="/shop">Shop</Link> at the regular price and choose free
              local delivery at checkout.
            </p>
          </div>
          <DeliveryChecker />
        </div>
      </div>
    </section>
  );
}
