import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { BOOKS } from '../../core/data/books.mock';
import { BookService } from '../../core/services/book.service';
import { Leitor } from './leitor';

describe('Leitor', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ providers: [provideRouter(routes)] }).compileComponents();
  });

  it('loads the PDF with a title, download, direct opening and return links', async () => {
    const harness = await RouterTestingHarness.create('/ler/versos-do-amanhecer');
    const element = harness.routeNativeElement!;
    const iframe = element.querySelector('iframe')!;
    expect(element.querySelector('h1')?.textContent).toBe('Versos do amanhecer');
    expect(iframe.getAttribute('src')).toBe('/ebooks/versos-do-amanhecer.pdf#view=FitH');
    expect(iframe.title).toBe('Leitura de Versos do amanhecer');
    expect(element.querySelector('.download')?.getAttribute('href')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(element.querySelector('.download')?.getAttribute('download')).toBe('versos-do-amanhecer.pdf');
    expect(element.querySelector('.open-pdf')?.getAttribute('target')).toBe('_blank');
    expect(element.querySelector('.open-pdf')?.getAttribute('href')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(element.querySelector('.back-link')?.getAttribute('href')).toBe('/livro/versos-do-amanhecer');
    expect(element.querySelector('a[href="/catalogo"]')).not.toBeNull();
    expect(element.querySelector('.hint')?.textContent).toContain('Se o PDF não aparecer');
  });

  it.each(BOOKS)('keeps independent PDF actions for $id', async book => {
    const harness = await RouterTestingHarness.create('/livro/' + book.id);
    const name = book.id + '.pdf';
    const path = book.pdfUrl;
    if (path === null) {
      expect(harness.routeNativeElement!.querySelector('.download')).toBeNull();
      await harness.navigateByUrl('/ler/' + book.id, Leitor);
      expect(harness.routeNativeElement!.querySelector('iframe, .open-pdf, .download')).toBeNull();
      expect(harness.routeNativeElement!.querySelector('.unavailable')).not.toBeNull();
      return;
    }
    const details = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.download')!;
    expect(details.getAttribute('href')).toBe(path);
    expect(details.download).toBe(name);

    await harness.navigateByUrl('/ler/' + book.id, Leitor);
    const reader = harness.routeNativeElement!;
    const frame = reader.querySelector('iframe')!;
    const open = reader.querySelector<HTMLAnchorElement>('.open-pdf')!;
    const download = reader.querySelector<HTMLAnchorElement>('.download')!;
    expect(frame.getAttribute('src')).toBe(path + '#view=FitH');
    expect(open.getAttribute('href')).toBe(path);
    expect(open.target).toBe('_blank');
    expect(open.relList.contains('noopener')).toBe(true);
    expect(download.getAttribute('href')).toBe(path);
    expect(download.download).toBe(name);
    expect(reader.querySelector('.hint')?.textContent).toContain('Se o PDF não aparecer');
    for (const action of [open, download]) {
      expect(action.compareDocumentPosition(frame) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('clears all PDF actions when a file is unavailable and recovers on the next book', async () => {
    const service = TestBed.inject(BookService);
    const [first, last] = service.books;
    const unavailable = { ...first, id: 'sem-pdf', pdfUrl: null };
    const lookup = service.getBookById.bind(service);
    vi.spyOn(service, 'getBookById').mockImplementation(id =>
      id === unavailable.id ? unavailable : lookup(id),
    );

    const harness = await RouterTestingHarness.create('/ler/' + first.id);
    const root = harness.routeNativeElement!;
    expect(root.querySelector('iframe')?.getAttribute('src')).toBe(first.pdfUrl + '#view=FitH');
    expect(root.querySelectorAll('.actions a')).toHaveLength(2);

    await harness.navigateByUrl('/ler/' + unavailable.id, Leitor);
    expect(root.querySelector('.unavailable h2')?.textContent).toBe('PDF indisponível');
    expect(root.querySelector('iframe, .actions a, a[download], a[target="_blank"]')).toBeNull();
    expect(root.querySelector('.back-link')?.getAttribute('href')).toBe('/livro/' + unavailable.id);

    await harness.navigateByUrl('/ler/' + last.id, Leitor);
    expect(root.querySelector('.unavailable')).toBeNull();
    expect(root.querySelector('iframe')?.getAttribute('src')).toBe(last.pdfUrl + '#view=FitH');
    expect(root.querySelectorAll('.actions a')).toHaveLength(2);
    expect(root.querySelector('.download')?.getAttribute('href')).toBe(last.pdfUrl);
    expect(root.querySelector('.download')?.getAttribute('download')).toBe(last.id + '.pdf');
    expect(root.querySelector('.open-pdf')?.getAttribute('href')).toBe(last.pdfUrl);
  });

  it('replaces the PDF when the ID changes and clears it for an invalid ID', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/ler/versos-do-amanhecer', Leitor);
    const second = await harness.navigateByUrl('/ler/casa-das-mares', Leitor);
    expect(second).toBe(first);
    expect(harness.routeNativeElement?.querySelector('iframe')?.getAttribute('src')).toBe('/ebooks/casa-das-mares.pdf#view=FitH');
    expect(harness.routeNativeElement?.querySelector('.download')?.getAttribute('download')).toBe('casa-das-mares.pdf');
    await harness.navigateByUrl('/ler/inexistente', Leitor);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.download')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.open-pdf, a[target="_blank"]')).toBeNull();
    await harness.navigateByUrl('/ler/causos-do-sertao', Leitor);
    expect(harness.routeNativeElement?.querySelector('iframe')?.getAttribute('src')).toBe('/ebooks/causos-do-sertao.pdf#view=FitH');
  });

  it('handles direct access to an invalid ID', async () => {
    const harness = await RouterTestingHarness.create('/ler/inexistente');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('.back-link')?.getAttribute('href')).toBe('/catalogo');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('a[download], a[target="_blank"]')).toBeNull();
  });

  it.each([null, 'https://example.com/book.pdf', '/ebooks/casa-das-mares.pdf#view=FitH'])('shows an unavailable state for PDF URL %s', async pdfUrl => {
    const service = TestBed.inject(BookService);
    const book = service.books[0]!;
    vi.spyOn(service, 'getBookById').mockReturnValue({ ...book, pdfUrl });
    const harness = await RouterTestingHarness.create('/ler/' + book.id);
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('PDF indisponível');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.download')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.open-pdf, a[target="_blank"]')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.back-link')?.getAttribute('href')).toBe('/livro/' + book.id);
  });
});
