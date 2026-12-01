// Finner datoen et arrangement skjer, fra tittelen på bokmerket eller fra arrangementssiden (se oppmote.ts).
// Datoene som blir funnet, huskes i .cache/, så de ikke går tapt når arrangøren tar ned siden.
import fs from 'node:fs';
import path from 'node:path';

const HUSKET = path.resolve('.cache/oppmote-datoer.json');
const GYLDIG = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const MND = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];

// «2026-12-05T18:00:00.000Z» er verdenstid og regnes om til norsk dato. Ellers gjelder datoen slik arrangøren
// skriver den (noen oppgir feil tidssone bak klokkeslettet).
function norskDato(s: string): string | undefined {
  const dato = s.endsWith('Z') && !isNaN(Date.parse(s))
    ? new Date(s).toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' })
    : s.slice(0, 10);
  return GYLDIG.test(dato) ? dato : undefined;
}

// «Marstein … OSLO fre. 20. nov. 2026, 20:30» → 2026-11-20
export function datoFraTittel(tittel: string): string | undefined {
  const m = tittel.match(/\b(\d{1,2})\.\s*(jan|feb|mar|apr|mai|jun|jul|aug|sep|okt|nov|des)[a-zæøå]*\.?\s+(20\d\d)\b/i);
  return m ? norskDato(`${m[3]}-${String(MND.indexOf(m[2].toLowerCase()) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`) : undefined;
}

// Alle schema.org-arrangementer i en JSON-LD-blokk (Event, MusicEvent osv.).
function arrangementer(v: unknown): string[] {
  if (Array.isArray(v)) return v.flatMap(arrangementer);
  if (!v || typeof v !== 'object') return [];
  const o = v as Record<string, unknown>;
  const erEvent = [o['@type']].flat().some((t) => typeof t === 'string' && /Event$/.test(t));
  if (erEvent && typeof o.startDate === 'string') return [o.startDate];
  return Object.values(o).flatMap(arrangementer);
}

export function datoFraHtml(html: string): string | undefined {
  const jsonld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].flatMap(([, s]) => {
    try { return arrangementer(JSON.parse(s)); } catch { return []; }
  });
  const felt = [...html.matchAll(/"(?:start_time|start_at)":\s*"(20\d\d-[^"]+)"/g)].map((m) => m[1]);
  // Viser siden flere ulike datoer, vet vi ikke hvilken som gjelder, og da gjetter vi ikke.
  for (const funn of [jsonld, felt]) {
    const datoer = [...new Set(funn.map(norskDato).filter((d) => d !== undefined))];
    if (datoer.length === 1) return datoer[0];
  }
  return undefined;
}

let husket: Record<string, string> | undefined;
function les(): Record<string, string> {
  try { return JSON.parse(fs.readFileSync(HUSKET, 'utf8')); } catch { return {}; }
}

// Datoen arrangementet skjer, eller undefined hvis den ikke finnes.
export async function arrangementsdato(url: string, tittel: string): Promise<string | undefined> {
  husket ??= les();
  let dato = datoFraTittel(tittel);
  if (!dato) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; nettstedbygger)', Accept: 'text/html' },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) dato = datoFraHtml(await res.text());
    } catch {
      // Siden svarte ikke: bruk datoen vi fant sist.
    }
  }
  if (!dato) return husket[url];
  if (husket[url] !== dato) {
    husket[url] = dato;
    try {
      fs.mkdirSync(path.dirname(HUSKET), { recursive: true });
      fs.writeFileSync(HUSKET, JSON.stringify(husket, null, 2) + '\n');
    } catch (err) {
      console.warn(`Kunne ikke huske arrangementsdatoen: ${(err as Error).message}`);
    }
  }
  return dato;
}
