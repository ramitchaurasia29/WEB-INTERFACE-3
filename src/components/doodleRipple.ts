/**
 * Water ripples *inside* doodles: a doodle stays where it is, but expanding rings
 * from the hover trail pass through it and bend its strokes, like ink written on
 * water. Each affected doodle gets its own SVG filter: up to three ring images
 * (one per nearby trail point) are placed at the pointer, summed, and fed to an
 * feDisplacementMap.
 */

export type RipplePoint = { x: number; y: number; t: number };

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_SIZE = 256;
const RINGS = 3; // crests across the ring image's radius
const SOURCES = 3; // ring sources mixed per doodle
const WARP = 14; // px feDisplacementMap scale (peak bend is half of this)
const START_RADIUS = 24; // px ring radius when a trail point is born
const SPREAD = 0.13; // px per ms the rings grow outward
const DECAY = 800; // ms amplitude time constant

let ringMap: string | null = null;

/** A radial displacement map: R/G push pixels outward/inward along rings that fade toward the edge. */
function ringMapUrl() {
  if (ringMap) return ringMap;
  const c = document.createElement('canvas');
  c.width = c.height = MAP_SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(MAP_SIZE, MAP_SIZE);
  const half = MAP_SIZE / 2;
  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      const dx = x + 0.5 - half;
      const dy = y + 0.5 - half;
      const r = Math.hypot(dx, dy) / half; // 0 at centre, 1 at edge
      let vx = 0;
      let vy = 0;
      if (r < 1 && r > 0) {
        // rings, quiet at the very centre and fading out toward the rim
        const wave = Math.sin(r * RINGS * 2 * Math.PI) * Math.min(1, r * 6) * (1 - r) ** 1.5;
        vx = (dx / (r * half)) * wave;
        vy = (dy / (r * half)) * wave;
      }
      const i = (y * MAP_SIZE + x) * 4;
      img.data[i] = Math.round(128 + 127 * vx);
      img.data[i + 1] = Math.round(128 + 127 * vy);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  ringMap = c.toDataURL();
  return ringMap;
}

type Rig = {
  filter: SVGFilterElement;
  images: SVGFEImageElement[];
  gains: SVGFEFuncRElement[][]; // [source][R, G] transfer funcs
};

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

let uid = 0;

export class DoodleRipples {
  private rigs = new Map<HTMLElement, Rig>();

  constructor(private defs: SVGDefsElement) {}

  private rig(target: HTMLElement): Rig {
    const existing = this.rigs.get(target);
    if (existing) return existing;
    const id = `doodle-ripple-${++uid}`;
    const filter = el('filter', {
      id,
      x: '-20%',
      y: '-20%',
      width: '140%',
      height: '140%',
      'color-interpolation-filters': 'sRGB',
    });
    filter.appendChild(el('feFlood', { 'flood-color': 'rgb(128,128,128)', result: 'neutral' }));
    const href = ringMapUrl();
    const images: SVGFEImageElement[] = [];
    const gains: SVGFEFuncRElement[][] = [];
    for (let s = 0; s < SOURCES; s++) {
      const img = el('feImage', { href, preserveAspectRatio: 'none', x: 0, y: 0, width: 0, height: 0, result: `img${s}` });
      img.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', href);
      filter.appendChild(img);
      // outside the ring image counts as "no displacement"
      filter.appendChild(el('feComposite', { in: `img${s}`, in2: 'neutral', operator: 'over', result: `map${s}` }));
      const xfer = el('feComponentTransfer', { in: `map${s}`, result: `src${s}` });
      const fr = el('feFuncR', { type: 'linear', slope: 0, intercept: 0.5 });
      const fg = el('feFuncG', { type: 'linear', slope: 0, intercept: 0.5 });
      xfer.append(fr, fg);
      filter.appendChild(xfer);
      images.push(img);
      gains.push([fr as unknown as SVGFEFuncRElement, fg as unknown as SVGFEFuncRElement]);
    }
    // sum the sources around the neutral 0.5
    let acc = 'src0';
    for (let s = 1; s < SOURCES; s++) {
      filter.appendChild(el('feComposite', { in: acc, in2: `src${s}`, operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: -0.5, result: `sum${s}` }));
      acc = `sum${s}`;
    }
    filter.appendChild(
      el('feDisplacementMap', { in: 'SourceGraphic', in2: acc, scale: WARP, xChannelSelector: 'R', yChannelSelector: 'G' }),
    );
    this.defs.appendChild(filter);
    const rig = { filter, images, gains };
    this.rigs.set(target, rig);
    return rig;
  }

  private release(target: HTMLElement) {
    const rig = this.rigs.get(target);
    if (!rig) return;
    rig.filter.remove();
    target.style.removeProperty('filter');
    this.rigs.delete(target);
  }

  /** Update every doodle under `root` for the current trail; an empty trail settles them all. */
  update(root: ParentNode, trail: RipplePoint[], now: number) {
    for (const t of this.rigs.keys()) if (!t.isConnected) this.release(t);
    if (!trail.length) {
      [...this.rigs.keys()].forEach((t) => this.release(t));
      return;
    }

    for (const target of root.querySelectorAll<HTMLElement>('.doodle__art')) {
      const box = target.parentElement ?? target;
      const rect = box.getBoundingClientRect();
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // rings that currently reach this doodle, strongest first
      const hits: { p: RipplePoint; radius: number; gain: number }[] = [];
      for (const p of trail) {
        const age = now - p.t;
        const radius = START_RADIUS + SPREAD * age;
        const ex = Math.max(rect.left, Math.min(p.x, rect.right)) - p.x;
        const ey = Math.max(rect.top, Math.min(p.y, rect.bottom)) - p.y;
        if (ex * ex + ey * ey > radius * radius) continue;
        hits.push({ p, radius, gain: Math.exp(-age / DECAY) });
      }
      if (!hits.length) {
        this.release(target);
        continue;
      }
      hits.sort((a, b) => b.gain - a.gain);

      const rig = this.rig(target);
      // pointer → the doodle's own (unrotated) coordinates
      const rot = (parseFloat(box.style.getPropertyValue('--rot')) || 0) * (Math.PI / 180);
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      for (let s = 0; s < SOURCES; s++) {
        const hit = hits[s];
        const [fr, fg] = rig.gains[s];
        if (!hit) {
          fr.setAttribute('slope', '0');
          fg.setAttribute('slope', '0');
          continue;
        }
        const vx = hit.p.x - cx;
        const vy = hit.p.y - cy;
        const lx = vx * cos + vy * sin + w / 2;
        const ly = -vx * sin + vy * cos + h / 2;
        const img = rig.images[s];
        const size = hit.radius * 2;
        img.setAttribute('x', (lx - hit.radius).toFixed(1));
        img.setAttribute('y', (ly - hit.radius).toFixed(1));
        img.setAttribute('width', size.toFixed(1));
        img.setAttribute('height', size.toFixed(1));
        const g = hit.gain.toFixed(3);
        const b = (0.5 - 0.5 * hit.gain).toFixed(3);
        fr.setAttribute('slope', g);
        fr.setAttribute('intercept', b);
        fg.setAttribute('slope', g);
        fg.setAttribute('intercept', b);
      }
      target.style.filter = `url(#${rig.filter.id})`;
    }
  }

  dispose() {
    [...this.rigs.keys()].forEach((t) => this.release(t));
  }
}
