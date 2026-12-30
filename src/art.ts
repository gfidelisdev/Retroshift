import type { Theme } from './tracks';

type Frame = 'straight' | 'left' | 'right';
const THEMES: Theme[] = ['synth', 'steam', 'cyber'];
const FRAMES: Frame[] = ['straight', 'left', 'right'];
const HUES: Record<string, number> = {
  '#ffb23f': 38, '#43d4f1': 125, '#a76dff': 260, '#e6e9f2': 0,
  '#ff5b70': 15, '#71ef92': 75, '#e0adff': 300,
};
export const artPath = (name:string) => import.meta.env.BASE_URL + 'art/' + name;

interface ThemeArt {
  panorama?: HTMLCanvasElement;
  cars: Partial<Record<Frame, HTMLImageElement>>;
}
export class Art {
  private art = new Map<Theme, ThemeArt>();
  private variants = new Map<string, HTMLCanvasElement>();
  constructor(){
    for (const theme of THEMES) {
      const entry: ThemeArt = { cars: {} };
      this.art.set(theme,entry);
      const panorama = new Image();
      panorama.onload = () => { entry.panorama = this.loopTexture(panorama); };
      panorama.src = artPath(theme + '-panorama.webp');
      for (const frame of FRAMES) {
        const img = new Image();
        img.onload = () => { entry.cars[frame] = img; };
        img.src = artPath(theme + '-' + frame + '.webp');
      }
    }
  }
  // A short overlap blends the last pixels into the first pixels, creating a continuous loop.
  // Do once on load rather than resampling/allocating a texture each animation frame.
  private loopTexture(img: HTMLImageElement) {
    const overlap = Math.max(8, Math.floor(img.width * .08));
    const width = img.width - overlap;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, overlap, 0, width, img.height, 0, 0, width, img.height);
    const blend = document.createElement('canvas');
    blend.width = overlap; blend.height = img.height;
    const b = blend.getContext('2d')!;
    b.drawImage(img, 0, 0);
    b.globalCompositeOperation = 'destination-in';
    const mask = b.createLinearGradient(0,0,overlap,0);
    mask.addColorStop(0,'transparent'); mask.addColorStop(1,'black');
    b.fillStyle = mask; b.fillRect(0,0,overlap,img.height);
    ctx.drawImage(blend, width-overlap, 0);
    return canvas;
  }
  panorama(theme: Theme) { return this.art.get(theme)?.panorama; }
  vehicle(theme: Theme, steer: number, color?: string): CanvasImageSource | undefined {
    const entry = this.art.get(theme);
    const frame: Frame = steer < -.28 ? 'left' : steer > .28 ? 'right' : 'straight';
    const resolvedFrame = entry?.cars[frame] ? frame : 'straight';
    const img = entry?.cars[resolvedFrame];
    if (!img || !color) return img;
    const key = theme + ':' + resolvedFrame + ':' + color;
    const saved = this.variants.get(key);
    if (saved) return saved;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    const hue = HUES[color] ?? 0;
    // Precompute opponent paint variations once instead of applying filters while racing.
    ctx.filter = color === '#e6e9f2' ? 'grayscale(.85) brightness(1.2)' : 'hue-rotate('+hue+'deg) saturate(1.15)';
    ctx.drawImage(img, 0, 0);
    this.variants.set(key,canvas);
    return canvas;
  }
}
