import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BookService } from '../../core/services/book.service';
import { BookCard } from '../../shared/components/book-card/book-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [BookCard, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly bookService = inject(BookService);
  protected readonly featuredBooks = this.bookService.featuredBooks;
}
