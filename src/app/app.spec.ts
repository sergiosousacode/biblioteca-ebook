import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { filter, firstValueFrom } from 'rxjs';

import { BookService } from './core/services/book.service';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
  });

  it('navigates between home and catalog with a shared footer and valid skip targets', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('footer')).toHaveLength(1);
    expect(element.querySelector('footer')?.textContent).toContain('Boas histórias merecem ser encontradas.');
    expect(element.querySelector('.skip-link')?.getAttribute('href')).toBe('/#conteudo');
    expect(element.querySelector('#conteudo')).not.toBeNull();
    element.querySelector<HTMLAnchorElement>('.explore')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
    expect(element.querySelector('h1')?.textContent).toBe('Nossa biblioteca');
    expect(element.querySelector('header nav a')?.getAttribute('aria-current')).toBe('page');
    expect(element.querySelectorAll('footer')).toHaveLength(1);
    expect(element.querySelector('footer .back-to-content')?.getAttribute('href')).toBe('/catalogo#conteudo');
    expect(element.querySelector('#conteudo')).not.toBeNull();

    element.querySelector<HTMLAnchorElement>('.brand')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(element.querySelectorAll('#destaques app-book-card')).toHaveLength(3);
    expect(element.querySelector('header nav a')?.hasAttribute('aria-current')).toBe(false);

    element.querySelector<HTMLAnchorElement>('header nav a')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
  });

  it('opens details from catalog and featured cards and returns to the catalog', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/catalogo');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLAnchorElement>('app-book-card h2 a')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/livro/versos-do-amanhecer');
    expect(element.querySelector('h1')?.textContent).toBe('Versos do amanhecer');
    expect(element.querySelectorAll('footer')).toHaveLength(1);
    element.querySelector<HTMLAnchorElement>('.back-link')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');

    await router.navigateByUrl('/');
    await fixture.whenStable();
    element.querySelector<HTMLAnchorElement>('#destaques app-book-card h3 a')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/livro/versos-do-amanhecer');

    await router.navigateByUrl('/livro/inexistente');
    await fixture.whenStable();
    element.querySelector<HTMLAnchorElement>('.back-link')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
  });

  it('navigates from details to reading and returns to details or catalog', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/livro/versos-do-amanhecer');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLAnchorElement>('.read-link')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/ler/versos-do-amanhecer');
    expect(element.querySelector('iframe')).not.toBeNull();
    expect(element.querySelectorAll('footer')).toHaveLength(1);
    element.querySelector<HTMLAnchorElement>('.back-link')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/livro/versos-do-amanhecer');
    element.querySelector<HTMLAnchorElement>('.read-link')!.click();
    await fixture.whenStable();
    element.querySelector<HTMLAnchorElement>('.return-links a[href="/catalogo"]')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');

    await router.navigateByUrl('/ler/inexistente');
    await fixture.whenStable();
    element.querySelector<HTMLAnchorElement>('.back-link')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
  });

  it('loads the home page at the root route', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('novos horizontes.');
    expect(harness.routeNativeElement?.querySelectorAll('#destaques app-book-card')).toHaveLength(3);
  });

  it('loads the catalog directly with its title and all books', async () => {
    const harness = await RouterTestingHarness.create('/catalogo');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Nossa biblioteca');
    expect(harness.routeNativeElement?.querySelectorAll('#catalogo app-book-card')).toHaveLength(TestBed.inject(BookService).books.length);
    expect(TestBed.inject(Title).getTitle()).toBe('Catálogo | Entrelinhas');
  });

  it('keeps the route and query when either content link is activated', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const root = fixture.nativeElement as HTMLElement;
    for (const url of ['/', '/catalogo?origem=home', '/livro/casa-das-mares', '/ler/casa-das-mares']) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      for (const selector of ['.skip-link', 'footer .back-to-content']) {
        const link = root.querySelector<HTMLAnchorElement>(selector)!;
        expect(link.getAttribute('href')).toBe(url + '#conteudo');
        link.focus();
        link.click();
        expect(document.activeElement).toBe(root.querySelector('main'));
        expect(router.url).toBe(url);
      }
    }
  });

  it('focuses new pages and changed book IDs, preserving initial and query-only focus', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const brand = root.querySelector<HTMLElement>('.brand')!;
    brand.focus();
    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(document.activeElement).toBe(brand);
    for (const url of ['/catalogo', '/livro/casa-das-mares', '/livro/causos-do-sertao', '/ler/causos-do-sertao']) {
      brand.focus();
      await router.navigateByUrl(url);
      await fixture.whenStable();
      expect(document.activeElement).toBe(root.querySelector('main'));
    }
    brand.focus();
    await router.navigateByUrl('/ler/causos-do-sertao?origem=livro');
    await fixture.whenStable();
    expect(document.activeElement).toBe(brand);
  });

  it('preserves search focus when only the fragment changes', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/catalogo?origem=home');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input')!;
    input.focus();
    await router.navigateByUrl('/catalogo?origem=home#catalogo');
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo?origem=home#catalogo');
    expect(document.activeElement).toBe(input);
    expect(root.querySelector('.skip-link')?.getAttribute('href')).toBe('/catalogo?origem=home#conteudo');
  });

  it('preserves native modified clicks on content links', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/catalogo');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector<HTMLAnchorElement>('.skip-link')!;
    link.focus();
    for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey']) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, [modifier]: true });
      // Observe the directive before suppressing JSDOM's default navigation.
      let intercepted = false;
      root.addEventListener('click', click => {
        intercepted = click.defaultPrevented;
        click.preventDefault();
      }, { once: true });
      link.dispatchEvent(event);
      expect(intercepted).toBe(false);
      expect(document.activeElement).toBe(link);
    }
  });

  it('leaves focus alone on back and forward navigations', async () => {
    TestBed.configureTestingModule({ providers: [provideLocationMocks()] });
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    router.setUpLocationChangeListener();
    await router.navigateByUrl('/');
    await router.navigateByUrl('/catalogo');
    await fixture.whenStable();
    const brand = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.brand')!;
    brand.focus();
    for (const direction of ['back', 'forward'] as const) {
      const done = firstValueFrom(router.events.pipe(filter(event => event instanceof NavigationEnd)));
      location[direction]();
      await done;
      await fixture.whenStable();
      expect(router.url).toBe(direction === 'back' ? '/' : '/catalogo');
      expect(document.activeElement).toBe(brand);
    }
  });
});
