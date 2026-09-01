// Money is computed in euro cents. See docs/POLICY.md for the pricing rules.
export const eurosToCents = euros => Math.round(euros * 100);
export const centsToEuros = cents => cents / 100;

// discountPct: whole percent off the subtotal; taxBp: tax in basis points (600 = 6%) on the discounted amount.
export function stayTotal({ rateCents, nights, discountPct = 0, taxBp = 0 }) {
  const subtotal = rateCents * nights;
  const discount = (subtotal * discountPct) / 100;
  const net = subtotal - discount;
  const tax = (net * taxBp) / 10000;
  return {
    subtotalCents: subtotal,
    discountCents: Math.round(discount),
    taxCents: Math.round(tax),
    totalCents: Math.round(net + tax),
  };
}

export const longStayDiscountPct = nights => (nights >= 30 ? 20 : nights >= 7 ? 10 : 0);
