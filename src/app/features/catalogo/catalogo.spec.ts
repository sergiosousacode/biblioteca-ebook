import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Book } from '../../core/models/book';
import { BookService } from '../../core/services/book.service';
import { Catalogo } from './catalogo';

describe('Catalogo', () => {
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

  it('matches category labels to books before and after an accent-insensitive search', async () => {
    const { root, service, search } = await renderCatalog();

    function expectCategories(books: readonly Book[]) {
      const cards = root.querySelectorAll('app-book-card');
      expect(cards).toHaveLength(books.length);
      books.forEach((book, index) => {
        const category = service.categories.find(item => item.id === book.categoryId)!;
        expect(cards[index].querySelector('h2')?.textContent).toBe(book.title);
        expect(cards[index].querySelector('.category')?.textContent).toBe(category.name);
      });
    }

    expectCategories(service.books);
    await search('  MARES  ');
    expectCategories([service.books.find(book => book.title === 'A casa das marés')!]);
  });

  it('keeps the search when switching categories and returning to Todas', async () => {
    const { root, fixture, search } = await renderCatalog();
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('app-category-filter button'));
    const label = (button: HTMLButtonElement) => button.textContent?.trim();

    async function select(name: string, titles: string[]) {
      buttons.find(button => label(button) === name)!.click();
      await fixture.whenStable();
      for (const button of buttons) {
        expect(button.getAttribute('aria-pressed')).toBe(String(label(button) === name));
      }
      expect(root.querySelector('input')?.value).toBe('Clara');
      expect(Array.from(root.querySelectorAll('app-book-card h2'), h => h.textContent)).toEqual(titles);
    }

    await search('Clara');
    await select('Poesia', ['Versos do amanhecer']);
    await select('Literatura', ['Entre ruas e rios']);
    await select('Todas', ['Versos do amanhecer', 'Entre ruas e rios']);
  });

  it('announces plural, singular and empty result counts in the live region', async () => {
    const { root, service, search } = await renderCatalog();
    const status = root.querySelector('[role="status"]')!;
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.getAttribute('aria-atomic')).toBe('true');
    expect(status.textContent?.trim()).toBe(service.books.length + ' livros encontrados');
    await search('marés');
    expect(status.textContent?.trim()).toBe('1 livro encontrado');
    await search('inexistente');
    expect(status.textContent?.trim()).toBe('0 livros encontrados');
    await search('Clara');
    expect(status.textContent?.trim()).toBe('2 livros encontrados');
  });

  it('filters the rendered catalog and restores it through the empty-state action', async () => {
    const { fixture, root: element, service } = await renderCatalog();
    const search = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(service.books.length);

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
    expect(element.querySelectorAll('#catalogo app-book-card')).toHaveLength(service.books.length);
    expect(poetry.getAttribute('aria-pressed')).toBe('false');
  });

  it('uses second-level headings and returns focus to search after clearing filters', async () => {
    const { fixture, root, service } = await renderCatalog();
    expect(root.querySelectorAll('app-book-card h2 a')).toHaveLength(service.books.length);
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
    it('loads only the first three covers eagerly in catalog order', async () => {
      const { service, expectCovers } = await renderCatalog();
      expectCovers(service.books);
    });

    it('promotes a later result on search and restores its lazy loading on reset', async () => {
      const { service, search, expectCovers } = await renderCatalog();
      const firstLazyBook = service.books[3];
      await search(firstLazyBook.title);
      expectCovers([firstLazyBook]);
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
