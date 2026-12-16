import {LocalDeliveryPrompt} from '~/components/LocalDeliveryPrompt';
import {ShopConfigurator} from '~/components/ShopConfigurator';
import {isVisitorInDeliveryArea} from '~/lib/deliveryGeo';
import {discountRatesByPurchaseType} from '~/lib/discountedPrice';
import {
  hasDiscountCodes,
  loadDiscountPreview,
  needsDiscountPreview,
  peekDiscountPreview,
} from '~/lib/discountPreview';
import {loadDisplayPrices} from '~/lib/product';
import {useLoaderData} from 'react-router';
import {logInfo} from '~/lib/log';

export const meta = () => {
  return [{title: 'Shop · Fizzy Leaf'}];
};

export async function loader({context, request}) {
  const loaded = await loadDisplayPrices(context.storefront, context.env);
  const cart = await context.cart.get();
  const previewRates = discountPreviewForCart(context, cart);
  logInfo('shop-loader', 'returning prices to UI', loaded);
  const nearby = isVisitorInDeliveryArea(request.headers);
  return {...loaded, previewRates, nearby};
}

function discountPreviewForCart(context, cart) {
  if (!hasDiscountCodes(cart)) return null;
  const peeked = peekDiscountPreview(context.session, cart);
  if (peeked) return peeked;
  if (needsDiscountPreview(cart)) {
    return loadDiscountPreview({
      storefront: context.storefront,
      cart,
      session: context.session,
    });
  }
  return discountRatesByPurchaseType(cart);
}

export default function ShopPage() {
  const {nearby} = useLoaderData();

  return (
    <section id="shop" className="section section--cream">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Shop</span>
          <h2>Tasting is believing.</h2>
          <p className="lead">
            Experience the Fizzy Leaf difference. Ships to Tennessee only —
            because it&apos;s made right here.
          </p>
        </div>
        <ShopConfigurator />
        {nearby ? <LocalDeliveryPrompt /> : null}
      </div>
    </section>
  );
}
