import qrcode from 'qrcode-generator';

export function certificateQr(url: string) {
  const qr = qrcode(0, 'M');
  qr.addData(url, 'Byte');
  qr.make();
  const margin = 4;
  const size = qr.getModuleCount();
  const runs: Array<{ x: number; y: number; width: number }> = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size;) {
      if (!qr.isDark(row, col)) { col++; continue; }
      const start = col;
      while (col < size && qr.isDark(row, col)) col++;
      runs.push({ x: start + margin, y: row + margin, width: col - start });
    }
  }
  return { size: size + 2 * margin, runs };
}
