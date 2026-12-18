import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { BookService } from './core/services/book.service';

async function getBookParams(): Promise<Record<string, string>[]> {
  return inject(BookService).books.map(book => ({ id: book.id }));
}

export const serverRoutes: ServerRoute[] = [
  {
    path: 'livro/:id',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
    getPrerenderParams: getBookParams,
  },
  {
    path: 'ler/:id',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
    getPrerenderParams: getBookParams,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
