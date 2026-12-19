// Download the static Casurina images referenced in src/data.js into public/img.
// The app intentionally stores these assets by basename, so this script does too.
import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync('src/data.js', 'utf8');
const paths = [...new Set(source.match(/\d{4}\/\d{2}\/[\w.\-]+\.(?:png|jpe?g|webp)/gi) || [])];
const outDir = path.resolve('public/img');
fs.mkdirSync(outDir, { recursive: true });
let ok = 0, failed = 0;

for (const relative of paths) {
  const filename = path.basename(relative);
  const destination = path.join(outDir, filename);
  if (fs.existsSync(destination) && fs.statSync(destination).size > 0) {
    console.log('exists', relative);
    ok++;
    continue;
  }
  const url = `https://casurina.in/wp-content/uploads/${relative}`;
  try {
    const response = await fetch(url, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; CasurinaDemoAssetSync/1.0)' },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 1000) throw new Error('response was unexpectedly small');
    fs.writeFileSync(destination, bytes);
    console.log('downloaded', relative);
    ok++;
  } catch (error) {
    console.warn('MISSING', relative, '-', error.message);
    failed++;
  }
}
console.log(`Static image sync finished: ${ok} available, ${failed} missing. Files: ${outDir}`);
if (failed) process.exitCode = 1;
