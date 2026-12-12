import type { APIRoute } from 'astro';
import landingHtml from '../landing.html?raw';

export const GET: APIRoute = () =>
  new Response(landingHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
