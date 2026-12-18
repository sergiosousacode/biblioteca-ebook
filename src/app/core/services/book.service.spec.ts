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

  it('returns the whole catalog without filters', () => {
    expect(service.filterBooks('', '')).toHaveLength(6);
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
    expect(service.filterBooks('inexistente', '')).toEqual([]);
    expect(service.filterBooks('', '')).toHaveLength(6);
  });
});
