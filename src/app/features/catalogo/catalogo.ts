import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { BookCard } from '../../shared/components/book-card/book-card';
import { SearchInput } from '../../shared/components/search-input/search-input';
import { CategoryFilter } from '../../shared/components/category-filter/category-filter';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [BookCard, SearchInput, CategoryFilter],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
})
export class Catalogo {
  protected readonly bookService = inject(BookService);
  protected readonly eagerCoverLimit = 3;
  protected readonly categories = this.bookService.categories;
  protected readonly query = signal('');
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly category = computed(() => {
    const id = this.params().get('categoria') ?? '';
    return this.categories.some(category => category.id === id) ? id : '';
  });
  protected readonly books = computed(() => this.bookService.filterBooks(this.query(), this.category()));

  protected selectCategory(id: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { categoria: id || null },
      queryParamsHandling: 'merge',
      preserveFragment: true,
    });
  }

  protected clearFilters(): void {
    this.query.set('');
    this.selectCategory('');
  }
}
