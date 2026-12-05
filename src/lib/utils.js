export const taka = (n) => '৳' + Number(n || 0).toLocaleString('en-US')
export const priceOf = (p) => Number(p.discount_price ?? p.original_price)
export const discountPct = (p) =>
  p.discount_price && p.discount_price < p.original_price
    ? Math.round((1 - p.discount_price / p.original_price) * 100) : 0
