import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Book } from '../../core/models/book';
import { BookService } from '../../core/services/book.service';
import { Catalogo } from './catalogo';

describe('Catalogo', () => {
  it('filters the rendered catalog and restores it through the empty-state action', async () => {
    await TestBed.configureTestingModule({ imports: [Catalogo], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(Catalogo);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const search = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(6);

    search.value = 'Clara';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(2);

    const poetry = Array.from(element.querySelectorAll<HTMLButtonElement>('app-category-filter button')).find(button => button.textContent?.trim() === 'Poesia')!;
    poetry.click();
    await fixture.whenStable();
    expect(poetry.getAttribute('aria-pressed')).toBe('true');
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(1);
    expect(element.querySelector('[role="status"]')?.textContent).toContain('1 livro encontrado');

    search.value = 'inexistente';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(0);
    expect(element.textContent).toContain('Nenhum livro encontrado');
    element.querySelector<HTMLButtonElement>('.empty button')!.click();
    await fixture.whenStable();
    expect(search.value).toBe('');
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(6);
    expect(poetry.getAttribute('aria-pressed')).toBe('false');
  });

  it('uses second-level headings and returns focus to search after clearing filters', async () => {
    await TestBed.configureTestingModule({ imports: [Catalogo], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(Catalogo);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('app-book-card h2 a')).toHaveLength(6);
    const input = root.querySelector('input')!;
    input.value = 'inexistente';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(root.querySelector('.empty h2')?.textContent).toBe('Nenhum livro encontrado');
    const clear = root.querySelector<HTMLButtonElement>('.empty button')!;
    clear.focus();
    clear.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('');
  });

  describe('cover loading by result position', () => {
    async function renderCatalog() {
      TestBed.configureTestingModule({ imports: [Catalogo], providers: [provideRouter([])] });
      const fixture = TestBed.createComponent(Catalogo);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      const service = TestBed.inject(BookService);

      function expectCovers(books: readonly Book[]) {
        const images = root.querySelectorAll('app-book-card img');
        expect(images).toHaveLength(books.length);
        books.forEach((book, index) => {
          expect(images[index].getAttribute('src')).toBe(book.coverUrl);
          expect(images[index].getAttribute('loading')).toBe(index < 3 ? 'eager' : 'lazy');
        });
      }

      async function search(value: string) {
        const input = root.querySelector('input')!;
        input.value = value;
        input.dispatchEvent(new Event('input'));
        await fixture.whenStable();
      }

      return { fixture, root, service, expectCovers, search };
    }

    it('loads only the first three covers eagerly in catalog order', async () => {
      const { service, expectCovers } = await renderCatalog();
      expectCovers(service.books);
    });

    it('promotes a later result on search and restores its lazy loading on reset', async () => {
      const { service, search, expectCovers } = await renderCatalog();
      const book = service.books[3];
      await search(book.title);
      expectCovers([book]);
      await search('');
      expectCovers(service.books);
    });

    it('recalculates loading after category selection and clearing combined filters', async () => {
      const { fixture, root, service, expectCovers, search } = await renderCatalog();
      const category = service.categories.find(item => item.id === service.books[3].categoryId)!;
      const buttons = root.querySelectorAll<HTMLButtonElement>('app-category-filter button');
      Array.from(buttons).find(button => button.textContent?.trim() === category.name)!.click();
      await fixture.whenStable();
      expectCovers(service.books.filter(book => book.categoryId === category.id));

      await search('inexistente');
      expectCovers([]);
      root.querySelector<HTMLButtonElement>('.empty button')!.click();
      await fixture.whenStable();
      expectCovers(service.books);
    });
  });
});
