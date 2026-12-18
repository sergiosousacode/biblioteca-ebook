import { BookService } from './book.service';

describe('BookService', () => {
  const service = new BookService();

  it('finds a book by exact ID and returns undefined for an unknown ID', () => {
    expect(service.getBookById('casa-das-mares')?.title).toBe('A casa das marés');
    expect(service.getBookById('inexistente')).toBeUndefined();
    expect(service.getBookById('')).toBeUndefined();
  });

  it('accepts only local ebook PDF paths for embedding and download', () => {
    const book = service.books[0]!;
    expect(service.getPdfUrl(book)).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(service.getPdfUrl(undefined)).toBeNull();
    for (const pdfUrl of [null, '', 'https://example.com/book.pdf', '//example.com/book.pdf',
      '/ebooks/../private.pdf', '/ebooks/%2e%2e/private.pdf', 'javascript:alert(1)', '/ebooks/file.html']) {
      expect(service.getPdfUrl({ ...book, pdfUrl })).toBeNull();
    }
  });

  it('resolves every category name and leaves unknown categories blank', () => {
    for (const category of service.categories) {
      expect(service.getCategoryName(category.id)).toBe(category.name);
    }
    for (const id of [undefined, '', 'inexistente']) {
      expect(service.getCategoryName(id)).toBe('');
    }
  });

  it('returns no books for an unknown category', () => {
    expect(service.filterBooks('', 'inexistente')).toEqual([]);
  });

  it('preserves catalog order for whitespace-only queries with and without a category', () => {
    for (const category of service.categories) {
      const expected = service.books.filter(book => book.categoryId === category.id);
      expect(service.filterBooks(' \t\n ', category.id)).toEqual(expected);
    }
    expect(service.filterBooks(' \t\n ', '')).toEqual(service.books);
  });

  it('returns the whole catalog without filters', () => {
    expect(service.filterBooks('', '')).toEqual(service.books);
  });

  it('normalizes accents, case and surrounding whitespace in titles', () => {
    expect(service.filterBooks('  MARES  ', '').map(book => book.id)).toEqual(['casa-das-mares']);
  });

  it('searches by author', () => {
    expect(service.filterBooks('tomas', '').map(book => book.id)).toEqual(['casa-das-mares']);
  });

  it('combines category and author and treats blank queries as empty', () => {
    expect(service.filterBooks('Clara', 'poesia').map(book => book.id)).toEqual(['versos-do-amanhecer']);
    expect(service.filterBooks('   ', 'poesia')).toHaveLength(2);
  });

  it('returns no matches without changing the catalog', () => {
    const original = [...service.books];
    expect(service.filterBooks('inexistente', '')).toEqual([]);
    expect(service.books).toEqual(original);
    expect(service.filterBooks('', '')).toEqual(original);
  });
});
