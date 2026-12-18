import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { App } from '../../../app';
import { routes } from '../../../app.routes';
import { BookService } from '../../../core/services/book.service';

describe('Footer and catalog navigation', () => {
  async function render(url: string) {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes), provideLocationMocks()] });
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    router.setUpLocationChangeListener();
    await router.navigateByUrl(url);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const footer = root.querySelector('footer')!;
    const active = () => root.querySelector('[aria-pressed="true"]')?.textContent?.trim();
    const categoryLink = (id: string) => footer.querySelector<HTMLAnchorElement>(`a[href*="categoria=${id}"]`)!;
    return { fixture, root, router, footer, active, categoryLink };
  }

  it('identifies the library, year, institutional link and both navigation lists', async () => {
    const { footer } = await render('/');
    expect(footer.textContent).toContain('entrelinhas.');
    expect(footer.textContent).toContain('Uma biblioteca digital dedicada à poesia, à literatura e às histórias populares.');
    expect(footer.textContent).toContain('Boas histórias merecem ser encontradas.');
    expect(footer.textContent).toContain('© ' + new Date().getFullYear() + ' Entrelinhas.');
    expect(footer.textContent).toContain('Desenvolvimento por Ampla TecServ');
    expect(footer.querySelector('a[href="https://amplatecserv.com.br"]')?.textContent).toBe('Ampla TecServ');
    const regions = Array.from(footer.querySelectorAll('nav'));
    expect(regions.map(nav => nav.querySelector('#' + nav.getAttribute('aria-labelledby'))?.textContent))
      .toEqual(['Navegação', 'Categorias']);
    const links = (nav: HTMLElement) => Array.from(nav.querySelectorAll('ul li a'), a => [a.textContent, a.getAttribute('href')]);
    expect(links(regions[0])).toEqual([['Início', '/'], ['Catálogo', '/catalogo']]);
    expect(links(regions[1])).toEqual(TestBed.inject(BookService).categories.map(c => [c.name, '/catalogo?categoria=' + c.id]));
  });

  it('focuses catalog content from another route, within catalog and on repeated selection', async () => {
    const { root, fixture, router, categoryLink, footer } = await render('/?origem=home');
    for (const id of ['poesia', 'literatura', 'literatura']) {
      const link = categoryLink(id);
      link.focus();
      link.click();
      await fixture.whenStable();
      expect(router.url).toBe('/catalogo?categoria=' + id);
      expect(document.activeElement).toBe(root.querySelector('main'));
      const books = TestBed.inject(BookService).books.filter(b => b.categoryId === id);
      expect(Array.from(root.querySelectorAll('app-book-card img'), img => img.getAttribute('src')))
        .toEqual(books.map(b => b.coverUrl));
    }
    const back = footer.querySelector<HTMLAnchorElement>('.back-to-content')!;
    expect(back.getAttribute('href')).toBe(router.url + '#conteudo');
    back.focus();
    back.click();
    expect(document.activeElement).toBe(root.querySelector('main'));
    expect(router.url).toBe('/catalogo?categoria=literatura');
  });

  it('restores direct filters and local focus through back and forward without serializing search', async () => {
    const { fixture, root, router, active } = await render('/catalogo?origem=home&categoria=poesia');
    expect(active()).toBe('Poesia');
    const input = root.querySelector('input')!;
    input.value = 'Clara';
    input.dispatchEvent(new Event('input'));
    const all = root.querySelector<HTMLButtonElement>('app-category-filter button')!;
    all.focus();
    all.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo?origem=home');
    const location = TestBed.inject(Location);
    for (const direction of ['back', 'forward'] as const) {
      const done = firstValueFrom(router.events.pipe(filter(event => event instanceof NavigationEnd)));
      location[direction]();
      await done;
      await fixture.whenStable();
      expect(active()).toBe(direction === 'back' ? 'Poesia' : 'Todas');
      expect(input.value).toBe('Clara');
      expect(document.activeElement).toBe(all);
    }
  });

  it('ignores unknown categories and clears combined filters while preserving unrelated parameters', async () => {
    const { fixture, root, router, active, categoryLink } = await render('/catalogo?origem=home&categoria=invalida');
    expect(active()).toBe('Todas');
    expect(root.querySelectorAll('app-book-card')).toHaveLength(TestBed.inject(BookService).books.length);
    categoryLink('poesia').click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo?origem=home&categoria=poesia');
    const input = root.querySelector('input')!;
    input.value = 'inexistente';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    root.querySelector<HTMLButtonElement>('.empty button')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo?origem=home');
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('');
    expect(active()).toBe('Todas');
    expect(Array.from(root.querySelectorAll('app-book-card img'), img => img.getAttribute('loading')))
      .toEqual(TestBed.inject(BookService).books.map((_, i) => i < 3 ? 'eager' : 'lazy'));
  });
});
