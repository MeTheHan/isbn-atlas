// Generates a small EAN-13 barcode PNG for scanner testing.
import { writeBarcode } from 'zxing-wasm/writer';
import fs from 'node:fs';

const outDir = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });

for (const [isbn, name] of [
  ['9789753638029', 'isbn_a'],
  ['9780134685991', 'isbn_b'],
]) {
  const res = await writeBarcode(isbn, { format: 'EAN13', scale: 3, withQuietZones: true, withHRT: true });
  if (res.error) throw new Error(res.error);
  const buf = Buffer.from(await res.image.arrayBuffer());
  fs.writeFileSync(`${outDir}/${name}.png`, buf);
  console.log(name, buf.length);
}
