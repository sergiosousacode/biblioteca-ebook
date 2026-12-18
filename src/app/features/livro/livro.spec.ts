import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { BookService } from '../../core/services/book.service';
import { Livro } from './livro';

describe('Livro', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ providers: [provideRouter(routes)] }).compileComponents();
  });

  it('loads book details directly with reading and download links', async () => {
    const harness = await RouterTestingHarness.create('/livro/versos-do-amanhecer');
    const element = harness.routeNativeElement!;
    const cover = element.querySelector<HTMLImageElement>('.cover')!;

    expect(element.querySelector('h1')?.textContent).toBe('Versos do amanhecer');
    expect(element.querySelector('.author')?.textContent).toBe('Clara Monte');
    expect(element.querySelector('.category')?.textContent).toBe('Poesia');
    expect(element.querySelector('.year')?.textContent).toContain('2021');
    expect(element.querySelector('.synopsis')?.textContent).toBe('Poemas sobre os pequenos recomeços que habitam cada manhã.');
    expect(cover.getAttribute('src')).toBe('/images/covers/amanhecer.svg');
    expect(cover.alt).toBe('Capa de Versos do amanhecer');
    expect(element.querySelector('.read-link')?.getAttribute('href')).toBe('/ler/versos-do-amanhecer');
    expect(element.querySelector('.download')?.getAttribute('href')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(element.querySelector('.download')?.getAttribute('download')).toBe('versos-do-amanhecer.pdf');
    expect(element.querySelector('#pdf-availability')).toBeNull();
    expect(element.querySelector('.back-link')?.getAttribute('href')).toBe('/catalogo');
  });

  it('keeps book details available with a blank label for an unknown category', async () => {
    const service = TestBed.inject(BookService);
    const book = { ...service.books[0], categoryId: 'inexistente' };
    vi.spyOn(service, 'getBookById').mockReturnValue(book);
    const harness = await RouterTestingHarness.create('/livro/' + book.id);
    const root = harness.routeNativeElement!;
    expect(root.querySelector('.category')?.textContent).toBe('');
    expect(root.querySelector('h1')?.textContent).toBe(book.title);
    expect(root.querySelector('.author')?.textContent).toBe(book.author);
    expect(root.querySelector('.download')?.getAttribute('href')).toBe(book.pdfUrl);
  });

  it('removes unsafe PDF actions on navigation and restores only the current links', async () => {
    const service = TestBed.inject(BookService);
    const [first, last] = service.books;
    const invalid = { ...first, id: 'indisponivel', pdfUrl: 'https://example.org/test.pdf' };
    const lookup = service.getBookById.bind(service);
    vi.spyOn(service, 'getBookById').mockImplementation(id => id === invalid.id ? invalid : lookup(id));

    const harness = await RouterTestingHarness.create('/livro/' + first.id);
    const root = harness.routeNativeElement!;
    expect(root.querySelector('.read-link')?.getAttribute('href')).toBe('/ler/' + first.id);
    expect(root.querySelector('.download')?.getAttribute('href')).toBe(first.pdfUrl);

    await harness.navigateByUrl('/livro/' + invalid.id, Livro);
    expect(root.querySelector('.actions a, a[download], a[href^="/ler/"]')).toBeNull();
    expect(root.querySelectorAll('button:disabled[aria-describedby="pdf-availability"]')).toHaveLength(2);
    expect(root.querySelector('#pdf-availability')?.textContent).toContain('PDF indisponível');

    await harness.navigateByUrl('/livro/' + last.id, Livro);
    expect(root.querySelector('#pdf-availability')).toBeNull();
    expect(Array.from(root.querySelectorAll('.actions a'), a => a.getAttribute('href')))
      .toEqual(['/ler/' + last.id, last.pdfUrl]);
    expect(root.querySelector('.download')?.getAttribute('download')).toBe(last.id + '.pdf');
  });

  it('disables PDF actions for a book without a file', async () => {
    const service = TestBed.inject(BookService);
    const book = service.books[0]!;
    vi.spyOn(service, 'getBookById').mockReturnValue({ ...book, pdfUrl: null });
    const harness = await RouterTestingHarness.create('/livro/' + book.id);
    const element = harness.routeNativeElement!;
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('.actions button'));
    expect(buttons.map(button => button.textContent?.trim())).toEqual(['Ler', 'Baixar PDF']);
    for (const button of buttons) {
      expect(button.disabled).toBe(true);
      expect(button.getAttribute('aria-describedby')).toBe('pdf-availability');
    }
    expect(element.querySelector('#pdf-availability')?.textContent).toContain('PDF indisponível');
    expect(element.querySelector('.download')).toBeNull();
  });

  it('updates a reused page when the ID changes, including missing and valid books', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/livro/versos-do-amanhecer', Livro);
    const second = await harness.navigateByUrl('/livro/casa-das-mares', Livro);
    expect(second).toBe(first);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('A casa das marés');
    expect(harness.routeNativeElement?.querySelector('.author')?.textContent).toBe('Tomás Vale');
    expect(harness.routeNativeElement?.querySelector('.category')?.textContent).toBe('Literatura');

    await harness.navigateByUrl('/livro/inexistente', Livro);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('.book-details')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.actions')).toBeNull();

    await harness.navigateByUrl('/livro/causos-do-sertao', Livro);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Causos do sertão');
    expect(harness.routeNativeElement?.querySelector('.not-found')).toBeNull();
  });

  it('handles direct access to a missing ID with a catalog return link', async () => {
    const harness = await RouterTestingHarness.create('/livro/inexistente');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('.back-link')?.getAttribute('href')).toBe('/catalogo');
    expect(harness.routeNativeElement?.querySelector('img')).toBeNull();
  });

  it('reserves space for each detail cover without lazy loading', async () => {
    const harness = await RouterTestingHarness.create();
    for (const book of TestBed.inject(BookService).books) {
      await harness.navigateByUrl('/livro/' + book.id, Livro);
      const cover = harness.routeNativeElement!.querySelector<HTMLImageElement>('img.cover')!;
      expect(cover.getAttribute('src')).toBe(book.coverUrl);
      expect(cover.alt).toBe('Capa de ' + book.title);
      expect(cover.getAttribute('width')).toBe('360');
      expect(cover.getAttribute('height')).toBe('460');
      expect(cover.getAttribute('loading')).not.toBe('lazy');
    }
  });
});
