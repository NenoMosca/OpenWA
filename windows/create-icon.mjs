import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'dashboard/public/openwa_logo.webp');
const output = path.join(root, 'windows/assets/openwa-personal.ico');
await mkdir(path.dirname(output), { recursive: true });
const png = await sharp(source).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // icon resource
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(0, 6); // width 256
header.writeUInt8(0, 7); // height 256
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
await writeFile(output, Buffer.concat([header, png]));
console.log(`Wrote ${path.relative(root, output)} (${(await readFile(output)).length} bytes)`);
