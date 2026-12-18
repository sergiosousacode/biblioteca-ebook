import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Book } from '../../../core/models/book';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './book-card.html',
  styleUrl: './book-card.scss',
})
export class BookCard {
  readonly imageLoading = input<'eager' | 'lazy'>('lazy');
  readonly headingLevel = input<2 | 3>(3);
  readonly book = input.required<Book>();
  readonly categoryName = input.required<string>();
}
