import { afterNextRender, Component, computed, inject, makeStateKey, signal, TransferState } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';
import { ContentFocusService } from '../../../core/services/content-focus.service';
import { ContentLink } from '../../directives/content-link';

const yearKey = makeStateKey<number>('footerYear');

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [ContentLink, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private readonly router = inject(Router);
  private readonly content = inject(ContentFocusService);
  private readonly state = inject(TransferState);
  protected readonly categories = inject(BookService).categories;
  protected readonly year = signal(this.state.get(yearKey, new Date().getFullYear()));
  protected readonly inCatalog = computed(() =>
    this.router.lastSuccessfulNavigation()?.finalUrl?.root.children['primary']?.segments[0]?.path === 'catalogo'
  );

  constructor() {
    this.state.onSerialize(yearKey, () => this.year());
    afterNextRender(() => this.year.set(new Date().getFullYear()));
  }

  protected focusCatalog(event: MouseEvent): void {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Page changes already receive focus in App. Query-only navigation stays on this page.
    if (this.inCatalog()) this.content.focusMain();
  }
}
