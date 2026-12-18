import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';

@Component({
  selector: 'app-leitor',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './leitor.html',
  styleUrl: './leitor.scss',
})
export class Leitor {
  private readonly route = inject(ActivatedRoute);
  private readonly bookService = inject(BookService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  protected readonly book = computed(() => this.bookService.getBookById(this.params().get('id') ?? ''));
  protected readonly pdfUrl = computed(() => this.bookService.getPdfUrl(this.book()));
  protected readonly viewerUrl = computed(() => {
    const url = this.pdfUrl();
    // Only local /ebooks/*.pdf paths validated by BookService may be embedded.
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(`${url}#view=FitH`) : null;
  });
}
