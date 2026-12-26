# COD store

One-product store: home page, product page, policies, and a cash-on-delivery order form. No card payments.

1. `config.mjs`: brand, contact details, prices, and where orders go.
2. `public/images/`: add images using the names and sizes in its README.
3. `google-sheet-orders.gs`: optional, sends orders to a Google Sheet.
4. Set `draft: false` when ready. The build lists anything still missing.

`npm run build` writes the site to `dist/`. Needs Node 18 or newer and no packages. Vercel builds it automatically.
