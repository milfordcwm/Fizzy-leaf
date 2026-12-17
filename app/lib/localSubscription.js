export const LOCAL_SELLING_PLAN_ID = 'gid://shopify/SellingPlan/6914506846';

export const LOCAL_PACKS = {
  12: {variantId: 'gid://shopify/ProductVariant/68457939992670', monthly: 29.99},
  24: {variantId: 'gid://shopify/ProductVariant/68457940025438', monthly: 59.99},
};

export function localCartLineInput(pack) {
  const {variantId} = LOCAL_PACKS[pack];
  const title = `${pack}-Pack`;
  return {
    merchandiseId: variantId,
    quantity: 1,
    sellingPlanId: LOCAL_SELLING_PLAN_ID,
    selectedVariant: {
      id: variantId,
      title,
      product: {
        handle: 'local-monthly-subscription',
        title: 'Local Monthly Subscription',
      },
      selectedOptions: [{name: 'Pack size', value: title}],
    },
  };
}
