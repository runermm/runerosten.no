// Delingskort: bildet (1200×630) som vises når en artikkel eller bokmelding deles på LinkedIn, Facebook o.l.
// Lages automatisk ved bygging (se src/pages/del/[...sti].jpg.ts). Artikkelbildet vises helt, uten beskjæring.
import satori from 'satori';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE } from './config';

// Stier regnes fra prosjektmappa (bygging kjøres der), siden Astro flytter denne filen ved bygging.
const ROT = process.cwd();
const require = createRequire(path.join(ROT, 'package.json'));
const font = (pakke: string, fil: string) => fs.readFileSync(require.resolve(`${pakke}/files/${fil}`));
const FONTER = [
  { name: 'Serif', data: font('@fontsource/source-serif-4', 'source-serif-4-latin-400-normal.woff'), weight: 400 as const },
  { name: 'Serif', data: font('@fontsource/source-serif-4', 'source-serif-4-latin-600-normal.woff'), weight: 600 as const },
  { name: 'Sans', data: font('@fontsource/inter', 'inter-latin-600-normal.woff'), weight: 600 as const },
];

// Samme farger som nettstedet (lyst tema).
const BG = '#fbf8f3', TEKST = '#2a2522', DEMPET = '#6e655d', AKSENT = '#7a2e1f', KANT = '#e2d9cc';
export const KORT = { width: 1200, height: 630 };
const BOKS = { w: 400, h: 470 }; // plassen bildet får til høyre

export interface Kort {
  type: string; // «Synspunkt» / «Bokmelding»
  title: string;
  undertittel?: string;
  bilde?: string; // /bilder/… i public/, eller en https-adresse (bokomslag)
  bare?: boolean; // gjennomsiktig bilde (emoji): mindre, uten skygge
}

// Minimal «JSX» for satori.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type, props: { style, children: children.length === 1 ? children[0] : children },
});

async function hentBilde(src: string): Promise<Buffer> {
  if (/^https?:/.test(src)) {
    const r = await fetch(src);
    if (!r.ok) throw new Error(`Fikk ikke hentet ${src}: ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  }
  return fs.readFileSync(path.join(ROT, 'public', src));
}

// Skalerer bildet så det får plass i boksen (aldri beskåret) og gir det som data-URI.
async function bildeNode(src: string, bare: boolean): Promise<Node> {
  const maks = bare ? { w: 300, h: 300 } : BOKS;
  const inn = sharp(await hentBilde(src)).rotate();
  const { data, info } = await inn
    .resize({ width: maks.w * 2, height: maks.h * 2, fit: 'inside', withoutEnlargement: true })
    [bare ? 'png' : 'jpeg']({ quality: 88 })
    .toBuffer({ resolveWithObject: true });
  const skala = Math.min(maks.w / info.width, maks.h / info.height);
  const w = Math.round(info.width * skala), hh = Math.round(info.height * skala);
  return {
    type: 'img',
    props: {
      src: `data:image/${bare ? 'png' : 'jpeg'};base64,${data.toString('base64')}`,
      width: w, height: hh,
      style: bare ? {} : { borderRadius: 10, boxShadow: '0 18px 40px -18px rgba(0,0,0,0.45)' },
    },
  };
}

// Uten bilde: portrettet i en sirkel, som på standardkortet (public/og.png).
async function portrettNode(): Promise<Node> {
  const D = 300;
  const buf = await sharp(fs.readFileSync(path.join(ROT, 'public/bilder/rune-portrett.jpg')))
    .rotate().resize(D * 2, D * 2, { fit: 'cover' }).jpeg({ quality: 88 }).toBuffer();
  return h('div', { display: 'flex', padding: 8, borderRadius: 999, background: KANT },
    { type: 'img', props: { src: `data:image/jpeg;base64,${buf.toString('base64')}`, width: D, height: D, style: { borderRadius: 999 } } });
}

const tittelStr = (t: string) => (t.length <= 34 ? 68 : t.length <= 60 ? 58 : t.length <= 90 ? 48 : 42);

export async function lagDelingskort(k: Kort): Promise<Buffer> {
  // Får vi ikke tak i bildet (f.eks. et bokomslag når bokelskere er nede), brukes portrettet, så byggingen ikke stopper.
  const bilde = k.bilde
    ? await bildeNode(k.bilde, !!k.bare).catch((e) => (console.warn(`Delingskort: ${e.message}`), portrettNode()))
    : await portrettNode();
  const tre = h('div', { display: 'flex', width: '100%', height: '100%', background: BG, fontFamily: 'Serif' },
    h('div', { width: 14, height: '100%', background: AKSENT }),
    h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '72px 48px 64px 82px' },
      h('div', { display: 'flex', flexDirection: 'column' },
        h('div', { fontFamily: 'Sans', fontWeight: 600, fontSize: 22, letterSpacing: 4, color: AKSENT, marginBottom: 26 }, k.type.toUpperCase()),
        h('div', { fontWeight: 600, fontSize: tittelStr(k.title), lineHeight: 1.12, color: TEKST }, k.title),
        ...(k.undertittel ? [h('div', { fontSize: 30, lineHeight: 1.3, color: DEMPET, marginTop: 22 }, k.undertittel)] : []),
      ),
      h('div', { display: 'flex', fontFamily: 'Sans', fontWeight: 600, fontSize: 22, letterSpacing: 4, color: AKSENT },
        `${SITE.author.toUpperCase()} · ${new URL(SITE.url).hostname.toUpperCase()}`),
    ),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: BOKS.w + 80, paddingRight: 80, height: '100%' }, bilde),
  );
  const svg = await satori(tre as never, { ...KORT, fonts: FONTER });
  return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
