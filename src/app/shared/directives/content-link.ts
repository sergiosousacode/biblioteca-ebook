import { Location } from '@angular/common';
import { computed, Directive, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ContentFocusService } from '../../core/services/content-focus.service';

@Directive({
  selector: 'a[appContentLink]',
  standalone: true,
  host: {
    '[attr.href]': 'href()',
    '(click)': 'goToContent($event)',
  },
})
export class ContentLink {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly content = inject(ContentFocusService);

  protected readonly href = computed(() => {
    const url = this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? this.router.url;
    return this.location.prepareExternalUrl(url.split('#')[0] + '#conteudo');
  });

  protected goToContent(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (this.content.focusMain()) event.preventDefault();
  }
}
