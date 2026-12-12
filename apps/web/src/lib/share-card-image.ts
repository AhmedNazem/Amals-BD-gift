import { fitInside, monogram, monogramPlace, qrArt } from './share-card';
import { drawCode, drawPaper } from './share-card-paint';
import { nameplateLines } from './nameplate-lines';

export type CardText = {
  lang: 'en' | 'ar'; title: string; meta: string; by: string; scan: string; link: string; painting: string;
};

const width = 1080, height = 1440, edge = 48, inner = 80, ink = '#3a2928';
/** The strip at the top of the sheet that the blossom grows into. */
const band = 150;

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

/** Twice 1080 by 1440 is sharp enough to print; a phone draws it at 1080 by 1440, which keeps the tap quick. */
export const cardScale = (touch: boolean) => (touch ? 1 : 2);

export async function drawShareCard(card: CardText, scale = 2): Promise<Blob> {
  const rtl = card.lang === 'ar';
  const display = rtl ? "'Aref Ruqaa'" : "'Bodoni Moda'";
  const body = "'Noto Sans Arabic', Arial, sans-serif";
  const [painting, sprig] = await Promise.all([
    load(card.painting), load('/identity/sakura-sprig.webp'),
    document.fonts.load(`400 64px ${display}`, card.title + card.by),
    document.fonts.load(`italic 400 100px ${display}`, card.by),
    document.fonts.load(`400 30px 'Noto Sans Arabic'`, card.meta + card.scan),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  drawPaper(ctx, width, height, edge);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  const start = rtl ? width - edge - inner : edge + inner;
  const text = (value: string, x: number, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, width - 2 * (edge + inner));
  };

  // Title, at most two lines, made smaller until the longest fits.
  const room = width - 2 * (edge + inner);
  let size = rtl ? 68 : 62, lines: string[];
  do {
    ctx.font = `400 ${size}px ${display}`;
    lines = nameplateLines(card.title, (value) => ctx.measureText(value).width, room);
  } while (lines.some((line) => ctx.measureText(line).width > room) && (size -= 2) > 28);
  const row = size * (rtl ? 1.45 : 1.2);
  const titleTop = 1010 - row * lines.length;

  // The painting in its mount takes the room above the title.
  const frame = 40;
  const tallest = titleTop - edge - band - 30 - 2 * frame;
  const shown = fitInside({ width: painting.naturalWidth, height: painting.naturalHeight }, room - 2 * frame, tallest);
  const x = (width - shown.width) / 2 - frame;
  const y = edge + band + (tallest - shown.height) / 2;
  ctx.save();
  ctx.shadowColor = '#392c2040';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#52483c';
  ctx.fillRect(x, y, shown.width + 2 * frame, shown.height + 2 * frame);
  ctx.restore();
  ctx.fillStyle = '#efe6d6';
  ctx.fillRect(x + 12, y + 12, shown.width + 56, shown.height + 56);
  ctx.drawImage(painting, x + frame, y + frame, shown.width, shown.height);

  ctx.textAlign = 'start';
  lines.forEach((line, i) => text(line, start, titleTop + row * (i + 0.8), `400 ${size}px ${display}`, '#302722'));
  text(card.meta, start, 1052, `400 28px ${body}`, '#6a5c4f');
  ctx.fillStyle = '#89776055';
  ctx.fillRect(edge + inner, 1086, room, 2);
  text(card.by, start, 1262, `${rtl ? '' : 'italic '}400 108px ${display}`, ink);
  text(card.scan, start, 1328, `400 26px ${body}`, '#8a5a24');

  const code = qrArt(card.link);
  const place = monogramPlace(code.logo);
  drawCode(ctx, code, place, monogram.path, rtl ? edge + inner : width - edge - inner - 260, 1112, 260);

  // The blossom grows in from the side edge away from where the words begin; its cut end is the picture's left side.
  ctx.save();
  ctx.translate(rtl ? edge : width - edge - 2, edge + 16);
  if (!rtl) ctx.scale(-1, 1);
  const sprigWidth = 300;
  ctx.drawImage(sprig, 0, 0, sprigWidth, (sprigWidth * sprig.naturalHeight) / sprig.naturalWidth);
  ctx.restore();

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/jpeg', 0.92));
}
