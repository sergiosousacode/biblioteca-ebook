import { Injectable } from '@angular/core';
import { BOOKS, CATEGORIES } from '../data/books.mock';
import { Book } from '../models/book';

@Injectable({ providedIn: 'root' })
export class BookService {
  readonly books = BOOKS;
  readonly categories = CATEGORIES;
  readonly featuredBooks: readonly Book[] = BOOKS.slice(0, 3);

  getBookById(id: string): Book | undefined {
    return this.books.find(book => book.id === id);
  }

  getCategoryName(categoryId: string | undefined): string {
    return this.categories.find(category => category.id === categoryId)?.name ?? '';
  }

  getPdfUrl(book: Book | undefined): string | null {
    const url = book?.pdfUrl;
    return url && /^\/ebooks\/[a-z0-9-]+\.pdf$/.test(url) ? url : null;
  }

  filterBooks(query: string, categoryId: string): readonly Book[] {
    const term = this.normalize(query);
    return this.books.filter(book =>
      (!categoryId || book.categoryId === categoryId) &&
      (!term || this.normalize(book.title).includes(term) || this.normalize(book.author).includes(term)),
    );
  }

  private normalize(value: string): string {
    return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  }
}
