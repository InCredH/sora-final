import type { CartItem } from '../context/ShopContext';
import { isBundleEligible } from '../data/products';
import { AppliedBundle, describeBundles } from './pricing';
import { getAdRef } from './adRef';

// Business WhatsApp number in international format (country code + number, no "+" or spaces).
export const ENQUIRY_WHATSAPP_NUMBER = '917021240047';

export type PaymentMethod = 'cod' | 'online';

interface EnquiryDetails {
  cart: CartItem[];
  subtotal: number;
  discountAmount: number;
  appliedPromo: string | null;
  bundles: AppliedBundle[];
  bundleDiscount: number;
  total: number;
  formatPrice: (amount: number) => string;
  paymentMethod: PaymentMethod;
  customerName?: string;
  customerAddress?: string;
  customerCity?: string;
  customerPincode?: string;
}

export const buildEnquiryMessage = ({
  cart,
  subtotal,
  discountAmount,
  appliedPromo,
  bundles,
  bundleDiscount,
  total,
  formatPrice,
  paymentMethod,
  customerName,
  customerAddress,
  customerCity,
  customerPincode,
}: EnquiryDetails): string => {
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

  const itemLines = cart.map((item, index) => {
    const unitPrice = item.product.price;
    return [
      `${index + 1}. *${item.product.name}*`,
      `   SKU: ${item.variant.sku ?? item.product.sku}`,
      `   Colour: ${item.variant.colorName}`,
      `   Bundle offer: ${isBundleEligible(item.product) ? 'Eligible' : 'Not eligible'}`,
      `   Quantity: ${item.quantity}`,
      `   Price: ${formatPrice(unitPrice)} x ${item.quantity} = ${formatPrice(unitPrice * item.quantity)}`,
    ].join('\n');
  });

  const adRef = getAdRef();

  const lines = [
    'Hello SORA, I would like to place an enquiry for the following:',
    '',
    ...(customerName?.trim() ? [`Name: ${customerName.trim()}`] : []),
    ...(customerAddress?.trim() ? [`Address: ${customerAddress.trim().replace(/\s*\n\s*/g, ', ')}`] : []),
    ...(customerCity?.trim() ? [`City: ${customerCity.trim()}`] : []),
    ...(customerPincode?.trim() ? [`Pincode: ${customerPincode.trim()}`] : []),
    ...(customerName?.trim() || customerAddress?.trim() ? [''] : []),
    ...itemLines.flatMap((block) => [block, '']),
    `Total items: ${totalUnits}`,
    `Subtotal: ${formatPrice(subtotal)}`,
    ...(bundleDiscount > 0
      ? [`Bundle offer (${describeBundles(bundles, formatPrice)}): -${formatPrice(bundleDiscount)}`]
      : []),
    ...(discountAmount > 0
      ? [`Discount${appliedPromo ? ` (${appliedPromo})` : ''}: -${formatPrice(discountAmount)}`]
      : []),
    `*Total (Free shipping): ${formatPrice(total)}*`,
    `Payment preference: ${paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online payment (Razorpay link on WhatsApp)'}`,
    ...(adRef ? [`Ref: ${adRef}`] : []),
    '',
    'Please confirm availability and next steps. Thank you!',
  ];

  return lines.join('\n');
};

export const buildWhatsAppUrl = (message: string): string =>
  `https://wa.me/${ENQUIRY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

/** Opens WhatsApp (app on mobile, WhatsApp Web on desktop) with the message pre-filled. */
export const openWhatsAppEnquiry = (message: string): void => {
  const url = buildWhatsAppUrl(message);
  // Note: passing "noopener" makes window.open always return null, so detach the opener manually instead.
  const popup = window.open(url, '_blank');
  if (popup) {
    popup.opener = null;
  } else {
    // Popup blocked — navigate in the same tab instead.
    window.location.href = url;
  }
};
