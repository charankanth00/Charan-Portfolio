const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const projectRoot = path.resolve(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');
const appDir = path.join(projectRoot, 'src', 'app');

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0f1d" />
      <stop offset="50%" stop-color="#0b1329" />
      <stop offset="100%" stop-color="#070b14" />
    </linearGradient>

    <!-- Glowing Rim Gradient -->
    <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22d3ee" />
      <stop offset="45%" stop-color="#3b82f6" />
      <stop offset="85%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>

    <!-- Center C Gradient -->
    <linearGradient id="cGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="30%" stop-color="#67e8f9" />
      <stop offset="70%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#818cf8" />
    </linearGradient>

    <!-- Left Bracket < Gradient -->
    <linearGradient id="leftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#22d3ee" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>

    <!-- Right Bracket > Gradient -->
    <linearGradient id="rightGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#818cf8" />
      <stop offset="100%" stop-color="#c084fc" />
    </linearGradient>

    <!-- Ambient Glow Filter -->
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="12" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Deep Slate Squircle Canvas -->
  <rect width="512" height="512" rx="120" fill="url(#bgGrad)" />

  <!-- Outer Neon Rim -->
  <rect x="16" y="16" width="480" height="480" rx="108" fill="none" stroke="url(#rimGrad)" stroke-width="22" stroke-opacity="0.95" />

  <!-- Soft Ambient Glow behind glyphs -->
  <circle cx="256" cy="256" r="140" fill="#3b82f6" opacity="0.18" filter="url(#softGlow)" />

  <!-- Left Code Bracket < -->
  <path
    d="M 148 180 L 76 256 L 148 332"
    fill="none"
    stroke="url(#leftGrad)"
    stroke-width="40"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Bold Central 'C' (Charan) -->
  <path
    d="M 314 188 C 290 156 252 142 208 142 C 142 142 92 192 92 256 C 92 320 142 370 208 370 C 252 370 290 356 314 324"
    fill="none"
    stroke="url(#cGrad)"
    stroke-width="50"
    stroke-linecap="round"
    transform="translate(48, 0)"
  />

  <!-- Right Code Bracket > -->
  <path
    d="M 364 180 L 436 256 L 364 332"
    fill="none"
    stroke="url(#rightGrad)"
    stroke-width="40"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Top-Right Cyan Live Dot -->
  <circle cx="415" cy="98" r="13" fill="#22d3ee" />
  <circle cx="415" cy="98" r="22" fill="none" stroke="#22d3ee" stroke-width="3.5" opacity="0.45" />
</svg>`;

async function run() {
  console.log('Generating customized favicons for Charan portfolio...');

  // 1. Write SVGs
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent);
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), svgContent);
  fs.writeFileSync(path.join(appDir, 'icon.svg'), svgContent);
  console.log('✓ Wrote icon.svg to public/ and src/app/');

  // 2. Render PNGs for various standard sizes
  const sizes = [16, 32, 48, 64, 180, 192, 512];
  const pngBuffers = {};

  for (const size of sizes) {
    const buf = await sharp(Buffer.from(svgContent))
      .resize(size, size)
      .png()
      .toBuffer();
    pngBuffers[size] = buf;
  }

  // 3. Write apple-touch-icon
  fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), pngBuffers[180]);
  fs.writeFileSync(path.join(appDir, 'apple-icon.png'), pngBuffers[180]);
  fs.writeFileSync(path.join(publicDir, 'icon-192.png'), pngBuffers[192]);
  fs.writeFileSync(path.join(publicDir, 'icon-512.png'), pngBuffers[512]);
  console.log('✓ Wrote apple-touch-icon and PWA icons');

  // 4. Construct valid multi-res ICO with 16x16, 32x32, 48x48
  const icoSizes = [16, 32, 48];
  const numImages = icoSizes.length;
  const headerSize = 6 + (16 * numImages);
  let currentOffset = headerSize;

  const dirEntries = [];
  const imageDataList = [];

  for (const size of icoSizes) {
    const pngData = pngBuffers[size];
    imageDataList.push(pngData);

    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0); // width
    entry.writeUInt8(size, 1); // height
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(pngData.length, 8); // image size
    entry.writeUInt32LE(currentOffset, 12); // offset

    dirEntries.push(entry);
    currentOffset += pngData.length;
  }

  const icoHeader = Buffer.alloc(6);
  icoHeader.writeUInt16LE(0, 0); // reserved
  icoHeader.writeUInt16LE(1, 2); // type: 1 = ICO
  icoHeader.writeUInt16LE(numImages, 4); // count

  const icoBuffer = Buffer.concat([
    icoHeader,
    ...dirEntries,
    ...imageDataList
  ]);

  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  fs.writeFileSync(path.join(appDir, 'favicon.ico'), icoBuffer);
  console.log('✓ Wrote multi-res favicon.ico to public/ and src/app/');
}

run().catch(console.error);
