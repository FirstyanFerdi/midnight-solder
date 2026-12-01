/**
 * Utilitas pembuat grid string SpriteDefinition deterministik untuk kanvas piksel (48x64, 64x64, dsb.).
 * Menghasilkan array string persis sesuai dimensi sehingga lolos validasi ketat SpriteFactory.
 */
export class PixelGridBuilder {
  readonly width: number;
  readonly height: number;
  private readonly grid: string[];

  constructor(width: number, height: number, fillChar = '.') {
    this.width = width;
    this.height = height;
    this.grid = Array.from({ length: width * height }, () => fillChar);
  }

  set(x: number, y: number, ch: string): this {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return this;
    this.grid[iy * this.width + ix] = ch;
    return this;
  }

  get(x: number, y: number): string {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return '.';
    return this.grid[iy * this.width + ix];
  }

  rect(x: number, y: number, w: number, h: number, ch: string): this {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py += 1) {
      for (let px = x0; px < x1; px += 1) {
        this.set(px, py, ch);
      }
    }
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, ch: string): this {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let py = y0; py <= y1; py += 1) {
      for (let px = x0; px <= x1; px += 1) {
        const dx = (px - cx) / Math.max(0.5, rx);
        const dy = (py - cy) / Math.max(0.5, ry);
        if (dx * dx + dy * dy <= 1) {
          this.set(px, py, ch);
        }
      }
    }
    return this;
  }

  line(x0: number, y0: number, x1: number, y1: number, ch: string): this {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 512; guard += 1) {
      this.set(ix0, iy0, ch);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
    return this;
  }

  /**
   * Menambahkan outline 1 piksel pada seluruh piksel non-transparan yang bersebelahan dengan '.'
   */
  applyOutline(outlineChar = 'o'): this {
    const snapshot = [...this.grid];
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        const idx = y * this.width + x;
        if (snapshot[idx] !== '.') continue;
        const n1 = x > 0 ? snapshot[idx - 1] : '.';
        const n2 = x < this.width - 1 ? snapshot[idx + 1] : '.';
        const n3 = y > 0 ? snapshot[idx - this.width] : '.';
        const n4 = y < this.height - 1 ? snapshot[idx + this.width] : '.';
        if (n1 !== '.' || n2 !== '.' || n3 !== '.' || n4 !== '.') {
          this.grid[idx] = outlineChar;
        }
      }
    }
    return this;
  }

  build(): string[] {
    const rows: string[] = [];
    for (let y = 0; y < this.height; y += 1) {
      rows.push(this.grid.slice(y * this.width, (y + 1) * this.width).join(''));
    }
    return rows;
  }
}
