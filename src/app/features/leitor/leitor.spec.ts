import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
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
    expect(iframe.getAttribute('src')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(iframe.title).toBe('Leitura de Versos do amanhecer');
    expect(element.querySelector('.download')?.getAttribute('href')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(element.querySelector('.download')?.getAttribute('download')).toBe('versos-do-amanhecer.pdf');
    expect(element.querySelector('.open-pdf')?.getAttribute('target')).toBe('_blank');
    expect(element.querySelector('.open-pdf')?.getAttribute('href')).toBe('/ebooks/versos-do-amanhecer.pdf');
    expect(element.querySelector('.back-link')?.getAttribute('href')).toBe('/livro/versos-do-amanhecer');
    expect(element.querySelector('a[href="/catalogo"]')).not.toBeNull();
    expect(element.querySelector('.hint')?.textContent).toContain('Se o PDF não aparecer');
  });

  it('replaces the PDF when the ID changes and clears it for an invalid ID', async () => {
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/ler/versos-do-amanhecer', Leitor);
    const second = await harness.navigateByUrl('/ler/casa-das-mares', Leitor);
    expect(second).toBe(first);
    expect(harness.routeNativeElement?.querySelector('iframe')?.getAttribute('src')).toBe('/ebooks/casa-das-mares.pdf');
    expect(harness.routeNativeElement?.querySelector('.download')?.getAttribute('download')).toBe('casa-das-mares.pdf');
    await harness.navigateByUrl('/ler/inexistente', Leitor);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.download')).toBeNull();
    await harness.navigateByUrl('/ler/causos-do-sertao', Leitor);
    expect(harness.routeNativeElement?.querySelector('iframe')?.getAttribute('src')).toBe('/ebooks/causos-do-sertao.pdf');
  });

  it('handles direct access to an invalid ID', async () => {
    const harness = await RouterTestingHarness.create('/ler/inexistente');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Livro não encontrado');
    expect(harness.routeNativeElement?.querySelector('.back-link')?.getAttribute('href')).toBe('/catalogo');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
  });

  it.each([null, 'https://example.com/book.pdf'])('shows an unavailable state for PDF URL %s', async pdfUrl => {
    const service = TestBed.inject(BookService);
    const book = service.books[0]!;
    vi.spyOn(service, 'getBookById').mockReturnValue({ ...book, pdfUrl });
    const harness = await RouterTestingHarness.create('/ler/' + book.id);
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('PDF indisponível');
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.download')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('.back-link')?.getAttribute('href')).toBe('/livro/' + book.id);
  });
});
