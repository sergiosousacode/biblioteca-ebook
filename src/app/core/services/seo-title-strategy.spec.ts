import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { BookService } from './book.service';
import { SeoTitleStrategy } from './seo-title-strategy';

describe('SEO during navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SeoTitleStrategy }],
    });
  });

  function tag(key: string) {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    const tags = TestBed.inject(DOCUMENT).head.querySelectorAll<HTMLMetaElement>(
      `meta[${attribute}="${key}"]`,
    );
    expect(tags, key).toHaveLength(1);
    return tags[0].content;
  }

  function checkPage(title: string, type = 'website', robots = 'noindex, follow') {
    expect(TestBed.inject(DOCUMENT).title).toBe(title);
    const description = tag('description');
    expect(description).toContain('fictíci');
    expect(tag('robots')).toBe(robots);
    expect(tag('og:type')).toBe(type);
    expect(tag('og:locale')).toBe('pt_BR');
    expect(tag('og:site_name')).toBe('Entrelinhas');
    for (const prefix of ['og', 'twitter']) {
      expect(tag(prefix + ':title')).toBe(title);
      expect(tag(prefix + ':description')).toBe(description);
    }
    return description;
  }

  it('deduplicates metadata and distinguishes home from catalog', async () => {
    const head = TestBed.inject(DOCUMENT).head;
    for (const content of ['old', 'duplicate']) {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = content;
      head.append(meta);
    }
    const harness = await RouterTestingHarness.create('/');
    expect(checkPage('Entrelinhas | Biblioteca de e-books')).toContain('biblioteca digital');
    await harness.navigateByUrl('/catalogo?categoria=poesia');
    expect(checkPage('Catálogo | Entrelinhas')).toContain('Pesquise');
    expect(head.querySelector('link[rel="canonical"],meta[property="og:image"],meta[name="twitter:image"]')).toBeNull();
  });

  it('replaces title, author, synopsis and type across details and readers', async () => {
    const harness = await RouterTestingHarness.create();
    const books = TestBed.inject(BookService).books;
    for (const path of ['livro', 'ler']) {
      for (const book of books) {
        await harness.navigateByUrl('/' + path + '/' + book.id);
        const description = path === 'livro'
          ? checkPage(book.title + ' — ' + book.author + ' | Entrelinhas', 'book')
          : checkPage('Lendo ' + book.title + ' | Entrelinhas');
        expect(description).toContain(book.title + ', de ' + book.author);
        expect(description).toContain(path === 'livro' ? book.synopsis : 'Leitura em PDF');
      }
    }
  });

  it('discards missing book metadata and restores follow on valid pages', async () => {
    const harness = await RouterTestingHarness.create();
    const book = TestBed.inject(BookService).books[0];
    for (const path of ['livro', 'ler']) {
      await harness.navigateByUrl('/' + path + '/' + book.id);
      await harness.navigateByUrl('/' + path + '/inexistente');
      const description = checkPage('Livro não encontrado | Entrelinhas', 'website', 'noindex, nofollow');
      expect(description).not.toContain(book.title);
      expect(description).not.toContain(book.author);
      await harness.navigateByUrl('/');
      checkPage('Entrelinhas | Biblioteca de e-books');
    }
  });
});
