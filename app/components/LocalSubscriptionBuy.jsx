import {useState} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {useAside} from '~/components/Aside';
import {AddButton} from '~/components/ShopConfigurator';
import {LOCAL_PACKS, localCartLineInput} from '~/lib/localSubscription';

export function LocalSubscriptionBuy() {
  const {open} = useAside();
  const [pack, setPack] = useState(12);

  return (
    <div className="local-buy">
      <div className="local-buy-packs" role="group" aria-label="Pack size">
        {Object.entries(LOCAL_PACKS).map(([size, {monthly}]) => (
          <button
            key={size}
            type="button"
            className={`local-buy-pack${Number(size) === pack ? ' active' : ''}`}
            aria-pressed={Number(size) === pack}
            onClick={() => setPack(Number(size))}
          >
            <span>{size} pack</span>
            <strong>${monthly}/mo</strong>
          </button>
        ))}
      </div>
      <CartForm
        route="/cart"
        inputs={{lines: [localCartLineInput(pack)]}}
        action={CartForm.ACTIONS.LinesAdd}
      >
        {(fetcher) => (
          <AddButton fetcher={fetcher} onAdded={() => open('cart')} />
        )}
      </CartForm>
    </div>
  );
}
