import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { Home } from './home';

describe('Home', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
  });

  it('shows the matching category on each of the three featured cards', async () => {
    const service = TestBed.inject(BookService);
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('#destaques app-book-card');
    expect(cards).toHaveLength(3);
    cards.forEach((card, index) => {
      const book = service.featuredBooks[index];
      const category = service.categories.find(item => item.id === book.categoryId)!;
      expect(card.querySelector('h3')?.textContent).toBe(book.title);
      expect(card.querySelector('.category')?.textContent).toBe(category.name);
    });
  });

  it('renders the hero, featured selection and catalog link', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('novos horizontes.');
    expect(element.querySelector('#destaques h2')?.textContent).toBe('Livros em destaque');
    expect(Array.from(element.querySelectorAll('#destaques h3'), heading => heading.textContent)).toEqual([
      'Versos do amanhecer', 'A casa das marés', 'Causos do sertão',
    ]);
    expect(element.querySelector('.explore')?.getAttribute('href')).toBe('/catalogo');
    expect(element.querySelector('input[type="search"]')).toBeNull();
  });

  it('uses decorative catalog covers in the hero without lazy loading', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const covers = TestBed.inject(BookService).books.map(book => book.coverUrl);
    const images = root.querySelectorAll<HTMLImageElement>('.hero-art[aria-hidden="true"] img');
    expect(images).toHaveLength(2);
    for (const image of images) {
      expect(covers).toContain(image.getAttribute('src'));
      expect(image.getAttribute('alt')).toBe('');
      expect(image.getAttribute('loading')).not.toBe('lazy');
      expect(image.getAttribute('width')).toBe('360');
      expect(image.getAttribute('height')).toBe('460');
    }
  });

  it('keeps featured card covers lazy', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const images = root.querySelectorAll('#destaques app-book-card img');
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) expect(image.getAttribute('loading')).toBe('lazy');
  });
});
