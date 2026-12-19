# Casurina Futuristic Demo

A separate React + Vite frontend concept. It does not modify the live Casurina WordPress website and is not connected to real checkout, payments, customer accounts, or orders.

## Run locally

```bash
npm install
npm run dev
```

## Sync Casurina images and product catalogue

After installing dependencies, run:

```bash
npm run catalog:sync
```

This downloads the campaign and collection images referenced in `src/data.js`, then fetches the public WooCommerce Store API catalogue and each product's primary image. Static and product images are saved in `public/img/`; the generated product catalogue is saved to `src/products.json`.

Restart the Vite dev server after syncing. If the script reports `MISSING`, that source image could not be fetched from the public website and needs manual checking. Products with no image exposed by the public Store API remain marked as photo-pending rather than displaying an unrelated image.

`npm run assets` additionally runs background-removal cutout generation, which is optional and can be resource-intensive. Use `npm run catalog:sync` for the normal image/catalogue refresh.

## Performance changes in this revision

- Removed the continuously-rendering decorative background WebGL canvas.
- Restricted the animated 3D hero and category showcase to desktop-sized screens.
- Mobile uses lightweight image-based layouts.
- Reduced pixel ratio and particle counts in the remaining desktop 3D scenes.

## Production build

```bash
npm run build
npm run preview
```
