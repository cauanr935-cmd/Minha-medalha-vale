import type { APIRoute } from 'astro';
import { carregarSite } from '../../dados/carregar';
import type { ArquivoUniversidade } from '../../lib/modelo';

export const getStaticPaths = () =>
  carregarSite().universidades.map((d) => ({ params: { uni: d.universidade.id }, props: d }));

export const GET: APIRoute<ArquivoUniversidade> = ({ props }) => Response.json(props);
