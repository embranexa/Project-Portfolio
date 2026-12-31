// Shrinks images and strips their metadata (GPS, camera, dates) in place.
// Originals are copied out of the repo first. Safe to run repeatedly.
//
//   npm run images                    process src/assets and public
//   npm run images -- --dry-run       show what would change
//   npm run images -- path/to/folder  process another folder or file
import { constants } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const MAX_EDGE = 2400; // px, longest side
const QUALITY = 82;
const WARN_BYTES = 25 * 1024 * 1024; // Cloudflare's per-file limit

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backupRoot = path.resolve(root, '../media-originals');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const unknown = args.filter((a) => a.startsWith('-') && a !== '--dry-run');
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(', ')}`);
  process.exit(1);
}
const given = args.filter((a) => !a.startsWith('-'));
const targets = given.length
  ? given.map((p) => path.resolve(p))
  : [path.join(root, 'src/assets'), path.join(root, 'public')];

const encoders = {
  jpeg: (img) => img.jpeg({ quality: QUALITY, mozjpeg: true }),
  png: (img) => img.png({ compressionLevel: 9, adaptiveFiltering: true }),
  webp: (img) => img.webp({ quality: QUALITY }),
};

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const hasMetadata = (m) =>
  Boolean(m.exif || m.xmp || m.iptc || m.icc || m.tifftagPhotoshop || m.comments?.length);

async function* walk(target) {
  if ((await stat(target)).isFile()) return yield target;
  for (const entry of await readdir(target, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

// Never overwrites an existing backup: a second version gets "-1", "-2", ...
async function backup(file) {
  const rel = path.relative(root, file);
  const inside = !rel.startsWith('..') && !path.isAbsolute(rel);
  const dest = path.join(backupRoot, inside ? rel : path.join('external', path.relative('/', file)));
  await mkdir(path.dirname(dest), { recursive: true });
  const { dir, name, ext } = path.parse(dest);
  for (let i = 0; ; i++) {
    try {
      const to = i ? path.join(dir, `${name}-${i}${ext}`) : dest;
      return await copyFile(file, to, constants.COPYFILE_EXCL);
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
    }
  }
}

async function processImage(file) {
  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  const encode = encoders[meta.format];
  if (!encode || (meta.pages ?? 1) > 1) return { skipped: 'animated or unsupported' };

  const tooBig = Math.max(meta.width, meta.height) > MAX_EDGE;
  if (!tooBig && !hasMetadata(meta)) return { clean: true };

  // autoOrient applies the EXIF rotation before sharp drops the metadata.
  const img = sharp(input)
    .autoOrient()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true });
  const output = await encode(img).toBuffer();
  if (hasMetadata(await sharp(output).metadata())) throw new Error('metadata still present');

  if (!dryRun) {
    await backup(file);
    // Write beside the original, then swap, so a crash can't leave half a file.
    const tmp = `${file}.tmp`;
    await writeFile(tmp, output);
    await rename(tmp, file);
  }
  return { before: input.length, after: output.length };
}

let changed = 0, clean = 0, failed = 0, before = 0, after = 0;
const warnings = [];

for (const target of targets) {
  for await (const file of walk(target)) {
    const name = path.relative(root, file);
    const { size } = await stat(file);
    if (/\.(jpe?g|png|webp)$/i.test(file)) {
      try {
        const r = await processImage(file);
        if (r.clean) clean++;
        else if (r.skipped) warnings.push(`${name}: not processed (${r.skipped})`);
        else {
          changed++;
          before += r.before;
          after += r.after;
          console.log(`${mb(r.before)} -> ${mb(r.after)}  ${name}`);
        }
      } catch (err) {
        failed++;
        console.error(`FAILED  ${name}: ${err.message}`);
      }
    } else if (/\.(heic|heif|avif|gif|tiff?|mov|mp4|m4v|webm)$/i.test(file)) {
      warnings.push(`${name}: not processed, may contain metadata (${mb(size)})`);
    }
    if (size > WARN_BYTES) warnings.push(`${name}: over Cloudflare's 25 MB limit`);
  }
}

console.log(
  `\n${dryRun ? 'Would change' : 'Changed'} ${changed}, already clean ${clean}, failed ${failed}. ${mb(before)} -> ${mb(after)}`,
);
if (changed && !dryRun) console.log(`Originals: ${backupRoot}`);
if (warnings.length) console.log(`\nCheck these:\n  ${warnings.join('\n  ')}`);
if (failed) process.exitCode = 1;
