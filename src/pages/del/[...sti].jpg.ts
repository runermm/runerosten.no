// Delingskort for hver artikkel og bokmelding: /del/artikler/<id>.jpg og /del/anmeldelser/<id>.jpg
import type { APIRoute, GetStaticPaths } from 'astro';
import { getArtikler, getAnmeldelser } from '../../lib';
import { boker } from '../../bokhylle';
import { lagDelingskort, type Kort } from '../../delingskort';

export const getStaticPaths = (async () => {
  const artikler = (await getArtikler()).map((a) => ({
    params: { sti: `artikler/${a.id}` },
    props: { type: 'Synspunkt', title: a.data.title, bilde: a.data.image, bare: a.data.imageBare } satisfies Kort,
  }));
  const norm = (t: string) => t.toLowerCase().trim();
  const anmeldelser = (await getAnmeldelser()).map((b) => {
    const d = b.data;
    const bok = boker.find((x) => norm(x.title) === norm(d.title));
    const omBoka = d.headline ? `«${d.title}» av ${d.bookAuthor}` : `av ${d.bookAuthor}`;
    return {
      params: { sti: `anmeldelser/${b.id}` },
      props: {
        type: 'Bokmelding',
        title: d.headline ?? d.title,
        undertittel: d.rating ? `${omBoka} · terningkast ${d.rating}` : omBoka,
        bilde: d.image ?? (bok?.cover ? `${bok.cover}?w=800` : undefined),
      } satisfies Kort,
    };
  });
  return [...artikler, ...anmeldelser];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await lagDelingskort(props as Kort)), { headers: { 'Content-Type': 'image/jpeg' } });
