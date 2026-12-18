# PK

A Next.js App Router storefront with an animated hoodie preview, a persistent local bag, and Stripe-hosted test checkout.

## Start on Windows

```powershell
npm.cmd install
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). The storefront and bag work before Stripe is configured.

## Deploy to Vercel

1. Import `PuneetKathpalia/Store` into Vercel and keep the detected Next.js build settings.
2. In the Vercel project settings, add `STRIPE_SECRET_KEY` using a Stripe **test** secret key (`sk_test_...`) and `APP_URL` using the deployed site's full HTTPS URL. Redeploy after changing environment variables.
3. Test the storefront and Stripe test checkout on the deployed URL before sharing it.

The storefront can deploy without the optional payment key, but Stripe checkout will return an error until both variables are configured. COD orders and custom-colour requests currently write private JSON files to the local filesystem. Vercel's function filesystem is not persistent, so those features need a persistent storage service and corresponding storage integration before they can reliably accept requests. Do not copy local order files or customer details into the Git repository.

## Edit the storefront

| File | What to change |
| --- | --- |
| `src/lib/catalog.ts` | Product name, price in paise, colours, sizes, and reference size measurements |
| `src/components/ProductPreview.tsx` | Product photo preview and hoodie front/back controls |
| `src/components/Storefront.tsx` | Product copy, options, bag, and page layout |
| `src/components/StoreServices.tsx` | Shipping and returns information shown to shoppers |
| `src/components/ComingSoon.tsx` | Upcoming colour preview and browser-local release reminder |
| `src/app/globals.css` | Theme, responsive layout, and hoodie animation |
| `public/rail` | The three photo assets from the 21st.dev demo |
| `public/products` | Original digital shoe and denim mockups |
| `src/app/api/checkout/route.ts` | Server-side prices, allowed shipping countries, and Stripe Checkout Session |

The clothing rail and card grid live in `src/components/ui`. The PK front photo is a branded mockup based on the [21st.dev Product Rail Gallery demo](https://docs.21st.dev/%40dhxwhy/components/product-rail-gallery). The side and back use the demo photographs. The colour variants tint the Heather Grey images. Replace these previews with photos of your inventory before launch. Edit the homepage and rail settings in `src/components/CollectionRail.tsx`.

## Try Stripe Checkout

1. Copy `.env.example` to `.env.local`.
2. Set `STRIPE_SECRET_KEY` to your Stripe sandbox secret key starting with `sk_test_`. Keep it in `.env.local`.
3. Set `APP_URL` to the address you open in your browser. Restart the development server.
4. Add a hoodie to the bag, open Checkout, and use Stripe's test card `4242 4242 4242 4242`, a future expiry, any three-digit CVC, and an Indian test shipping address. The return page looks up the payment in Stripe. [Stripe test cards](https://docs.stripe.com/testing#cards)

The starter uses INR card pricing and Indian shipping addresses for testing. The checkout route accepts test keys only. Before accepting real orders, add persistent order records and idempotent fulfillment through a verified Stripe webhook. Configure taxes, shipping rates, and your actual selling countries before switching to live payments. [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment)

## Try Cash on Delivery

Add an item, go to Checkout, and select Cash on Delivery. Enter sample Indian delivery details to place a test order and open its downloadable COD slip. The slip shows the amount due. No payment is collected and no order ships.

COD orders are saved as private JSON records in `data/cod-orders`. Set `PK_COD_ORDERS_DIR` to a private persistent directory in deployment. The slip link shows the order and destination city, state, and PIN. It omits the recipient name, phone, and street address.

## Check the project

Custom colour requests are saved as individual JSON records in `data/custom-requests`. They include the selected product, size, HEX code, and customer email. Review and reply manually before quoting or taking payment. Set `PK_CUSTOM_REQUESTS_DIR` to a private persistent directory in deployment.

```powershell
npm.cmd run typecheck
npm.cmd run build
```

