import { inkDrop, type qrArt } from './share-card';

/** The deckled sheet's outline, in hundredths of its width and height (as the card on screen). */
const deckle = [[0, 1.2], [7, .5], [18, 1], [27, .2], [39, .8], [53, 0], [66, .6], [81, .1], [93, .7], [99.4, .3],
  [99.7, 14], [99.1, 37], [100, 57], [99.3, 80], [99.8, 99], [92, 99.4], [84, 98.9], [71, 99.7], [57, 99], [42, 100],
  [33, 99.3], [19, 99.8], [8, 99.1], [.5, 99.6], [.9, 83], [.2, 62], [.8, 41], [0, 22]];

export function drawPaper(ctx: CanvasRenderingContext2D, width: number, height: number, edge: number) {
  ctx.fillStyle = '#231c17';
  ctx.fillRect(0, 0, width, height);
  const paper = ctx.createRadialGradient(width * .22, height * .12, 0, width * .22, height * .12, height);
  paper.addColorStop(0, '#fff9ec');
  paper.addColorStop(.62, '#f6ecd9');
  paper.addColorStop(1, '#e6d5b4');
  ctx.save();
  ctx.shadowColor = '#000a';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.beginPath();
  for (const [x, y] of deckle) ctx.lineTo(edge + (x / 100) * (width - 2 * edge), edge + (y / 100) * (height - 2 * edge));
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.restore();
}

/** The code on its perforated stamp, `side` pixels square. */
export function drawCode(
  ctx: CanvasRenderingContext2D, code: ReturnType<typeof qrArt>,
  place: { x: number; y: number; scale: number }, mark: string, left: number, top: number, side: number,
) {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = side * 2;
  const paint = stamp.getContext('2d')!;
  paint.scale(2, 2);
  paint.fillStyle = '#fffaf0';
  paint.fillRect(0, 0, side, side);
  paint.globalCompositeOperation = 'destination-out';
  const teeth = 14;
  for (let i = 0; i <= teeth; i++) {
    const at = (i / teeth) * side;
    for (const [x, y] of [[at, 0], [at, side], [0, at], [side, at]]) {
      paint.beginPath();
      paint.arc(x, y, 6, 0, Math.PI * 2);
      paint.fill();
    }
  }
  paint.globalCompositeOperation = 'source-over';
  const module = side / (code.size + 6);
  paint.translate(3 * module, 3 * module);
  paint.scale(module, module);
  paint.fillStyle = paint.strokeStyle = '#3a2928';
  // As one path, so that no seams show between neighbouring drops.
  paint.fill(new Path2D(code.dots.map(inkDrop).join('')));
  paint.lineWidth = 1;
  for (const [x, y] of code.eyes) {
    paint.beginPath();
    paint.roundRect(x + .5, y + .5, 6, 6, 1.6);
    paint.stroke();
    paint.beginPath();
    paint.fillStyle = '#7d3f4c';
    paint.roundRect(x + 2, y + 2, 3, 3, 1);
    paint.fill();
    paint.fillStyle = '#3a2928';
  }
  paint.translate(place.x, place.y);
  paint.scale(place.scale, place.scale);
  paint.fill(new Path2D(mark));
  ctx.drawImage(stamp, left, top, side, side);
}
