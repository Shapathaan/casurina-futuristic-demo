// Pull the complete public WooCommerce Store API catalogue (preserving every unique product ID)
// and download every gallery image into public/img/.
import fs from 'node:fs';
import path from 'node:path';

const API = 'https://casurina.in/wp-json/wc/store/v1/products';
const outDir = path.resolve('public/img');
fs.mkdirSync(outDir, { recursive: true });
const all = [];

for (let page = 1; ; page++) {
  const response = await fetch(`${API}?per_page=100&page=${page}`, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; CasurinaDemoCatalogSync/2.0)' },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`WooCommerce Store API returned HTTP ${response.status}`);
  const rows = await response.json();
  all.push(...rows);
  if (rows.length < 100) break;
}

if (!all.length) throw new Error('The public Store API returned no products; existing catalogue was not overwritten.');

const decode = (value) =>
  String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const output = [];
let downloaded = 0;
let failed = 0;

async function saveImage(image) {
  if (!image?.src) return null;
  const filename = path.basename(new URL(image.src).pathname);
  if (!filename) return null;
  const destination = path.join(outDir, filename);
  if (!fs.existsSync(destination) || fs.statSync(destination).size === 0) {
    try {
      const response = await fetch(image.src, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; CasurinaDemoCatalogSync/2.0)' },
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 1000) throw new Error('image response was unexpectedly small');
      fs.writeFileSync(destination, bytes);
      downloaded++;
    } catch (error) {
      console.warn('Image missing:', filename, error.message);
      failed++;
      return null;
    }
  }
  return `local:${filename}`;
}

for (const product of all) {
  const sourceTitle = decode(product.name);
  const name = sourceTitle.replace(/\s*\(copy\)/gi, '').trim();
  const images = [];
  for (const image of product.images || []) {
    const local = await saveImage(image);
    if (local && !images.includes(local)) images.push(local);
  }
  const prices = product.prices || {};
  const divisor = 10 ** (prices.currency_minor_unit ?? 2);
  const price = Number(prices.price || 0) / divisor;
  const regular = Number(prices.regular_price || 0) / divisor;
  const categories = (product.categories || []).map((c) => c.slug);
  const colorAttr = (product.attributes || []).find((a) => /color/i.test(a.name));
  const sizeAttr = (product.attributes || []).find((a) => /size/i.test(a.name));
  const rawShort = decode(product.short_description);

  output.push({
    id: String(product.id),
    name,
    sourceTitle,
    price,
    ...(regular > price ? { was: regular } : {}),
    type: categories.includes('panty') ? 'Panty' : categories.includes('two-pieces-set') ? 'Set' : 'Bra',
    categories,
    inStock: Boolean(product.is_in_stock),
    ...(!product.on_sale && output.length < 5 ? { tag: 'New' } : {}),
    trending: output.length < 8,
    best: output.length < 8,
    colors: (colorAttr?.terms || []).map((t) => t.name),
    sizes: (sizeAttr?.terms || []).map((t) => t.name),
    description: /contrast set that pairs deep black with soft powder blue lace/i.test(rawShort) ? '' : rawShort,
    img: images[0] || null,
    gallery: images,
    url: product.permalink || `https://casurina.in/product/${product.slug}/`,
    slug: product.slug,
  });
  console.log(images.length ? `ok (${images.length} images) [${product.id}] ${name}` : `no image [${product.id}] ${name}`);
}

fs.writeFileSync('src/products.json', JSON.stringify(output, null, 2));
console.log(`${output.length} products saved; ${downloaded} images downloaded; ${failed} failed.`);
