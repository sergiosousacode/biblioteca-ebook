import { DOCUMENT, inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContentFocusService {
  private readonly document = inject(DOCUMENT);

  focusMain(): boolean {
    const main = this.document.getElementById('conteudo');
    if (!main) return false;

    main.focus({ preventScroll: true });
    main.scrollIntoView?.({ block: 'start' });
    return true;
  }
}
