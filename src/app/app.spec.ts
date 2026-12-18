import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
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
    expect(element.querySelector('.skip-link')?.getAttribute('href')).toBe('#conteudo');
    expect(element.querySelector('#conteudo')).not.toBeNull();
    element.querySelector<HTMLAnchorElement>('.explore')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
    expect(element.querySelector('h1')?.textContent).toBe('Nossa biblioteca');
    expect(element.querySelector('nav a')?.getAttribute('aria-current')).toBe('page');
    expect(element.querySelectorAll('footer')).toHaveLength(1);
    expect(element.querySelector('footer a')?.getAttribute('href')).toBe('#conteudo');
    expect(element.querySelector('#conteudo')).not.toBeNull();

    element.querySelector<HTMLAnchorElement>('.brand')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(element.querySelectorAll('#destaques app-book-card')).toHaveLength(3);
    expect(element.querySelector('nav a')?.hasAttribute('aria-current')).toBe(false);

    element.querySelector<HTMLAnchorElement>('nav a')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/catalogo');
  });

  it('opens details from catalog and featured cards and returns to the catalog', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/catalogo');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLAnchorElement>('app-book-card h3 a')!.click();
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
    expect(harness.routeNativeElement?.querySelectorAll('#catalogo app-book-card')).toHaveLength(6);
    expect(TestBed.inject(Title).getTitle()).toBe('Catálogo | Entrelinhas');
  });
});
