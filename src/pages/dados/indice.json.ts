import type { APIRoute } from 'astro';
import { montarIndice } from '../../dados/indice';

export const GET: APIRoute = () => Response.json(montarIndice());
