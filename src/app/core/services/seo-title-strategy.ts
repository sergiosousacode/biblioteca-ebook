import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { BookService } from './book.service';

@Injectable()
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly books = inject(BookService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const route = snapshot.root.firstChild;
    const id = route?.paramMap.get('id');
    const book = id ? this.books.getBookById(id) : undefined;
    const missing = id != null && !book;
    const reader = route?.routeConfig?.path === 'ler/:id';
    let title = this.buildTitle(snapshot) ?? 'Entrelinhas';
    let description = route?.routeConfig?.path === 'catalogo'
      ? 'Pesquise por título, autor ou categoria no catálogo demonstrativo da Entrelinhas. As obras e os autores são fictícios.'
      : 'Descubra poesia, literatura e histórias populares na Entrelinhas, uma biblioteca digital demonstrativa com obras e autores fictícios.';

    if (book) {
      title = reader
        ? `Lendo ${book.title} | Entrelinhas`
        : `${book.title} — ${book.author} | Entrelinhas`;
      const summary = reader ? 'Leitura em PDF na Entrelinhas.' : book.synopsis;
      description = `${book.title}, de ${book.author}. ${summary} Obra e autoria fictícias.`;
    } else if (missing) {
      title = 'Livro não encontrado | Entrelinhas';
      description = 'Livro não encontrado. Explore o catálogo demonstrativo da Entrelinhas, com obras e autores fictícios.';
    }

    this.title.setTitle(title);
    this.setTag('description', description);
    this.setTag('robots', missing ? 'noindex, nofollow' : 'noindex, follow');
    this.setTag('og:title', title);
    this.setTag('og:description', description);
    this.setTag('og:type', book && !reader ? 'book' : 'website');
    this.setTag('og:site_name', 'Entrelinhas');
    this.setTag('og:locale', 'pt_BR');
    this.setTag('twitter:title', title);
    this.setTag('twitter:description', description);
  }

  private setTag(key: string, content: string): void {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    const selector = `${attribute}="${key}"`;
    for (const duplicate of this.meta.getTags(selector).slice(1)) {
      this.meta.removeTagElement(duplicate);
    }
    this.meta.updateTag({ [attribute]: key, content }, selector);
  }
}
