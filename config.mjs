// Everything you normally need to change is in this file.
export default {
  // true  = shows empty slots and "add this" notes, and hides the site from Google.
  // false = live. The build stops and lists anything important still missing.
  draft: true,

  brand: 'PrepLeb',
  siteUrl: '', // e.g. https://yourstore.com
  email: '',
  phone: '',
  hours: 'Monday to Saturday, 9:00 to 18:00',
  address: '',

  // WHERE ORDERS GO. Fill in at least one.
  orderEndpoint: '', // Google Sheet web app URL, see google-sheet-orders.gs
  whatsapp: '', // digits only with country code, e.g. 96170000000

  currency: 'USD',
  locale: 'en-US',
  deliveryArea: 'all of Lebanon',
  shippingFee: 0, // 0 shows "Free delivery"
  dispatchDays: 1,
  deliveryDays: [1, 3], // earliest and latest, in days after the order
  guaranteeDays: 90,

  // Real end date only, e.g. '2027-01-15T23:59:00Z'. Empty = no countdown.
  // When it passes, the timer disappears: update the prices below then.
  saleEndsAt: '2026-12-31T23:59:59+02:00',

  product: {
    name: '5-Blade Kitchen Scissors',
    unitPrice: 39.99,
    offers: [
      { id: 'b1g1', title: 'Buy 1 Get 1 Free', note: 'One for you, one to share', units: 2, price: 39.99 },
      { id: 'b2g2', title: 'Buy 2 Get 2 Free', note: 'Stock up the whole family', units: 4, price: 71.98, save: '10% OFF', tag: 'BEST VALUE' },
    ],
  },

  // Short phrases in the green strip under the hero.
  strip: ['Pay on Delivery', '5 Cuts in 1 Snip', 'No Cutting Board', 'Easy to Clean', 'Delivery Across Lebanon'],

  // Real figures only. Empty = hidden on the live site.
  rating: '', // e.g. '4.8'
  customers: '', // e.g. '350+ customers'
  // Real reviews only: { title: '', text: '', name: '' } (photos: review-1, review-2, review-3)
  reviews: [],
};
