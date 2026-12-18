import { afterNextRender, Component, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { ContentFocusService } from './core/services/content-focus.service';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  constructor() {
    const router = inject(Router);
    const injector = inject(Injector);
    const content = inject(ContentFocusService);

    router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      const navigation = router.lastSuccessfulNavigation();
      const previous = navigation?.previousNavigation?.finalUrl;
      // Leave initial hydration and browser history restoration to the browser.
      if (!previous || navigation?.trigger !== 'imperative') return;
      if (previous.toString().split(/[?#]/)[0] === event.urlAfterRedirects.split(/[?#]/)[0]) return;

      afterNextRender(() => {
        if (router.lastSuccessfulNavigation()?.id !== event.id) return;
        content.focusMain();
      }, { injector });
    });
  }
}
