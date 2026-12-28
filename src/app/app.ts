import { Component, DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { MARCA } from './marca';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  template: `
    <p class="faixa-teste">{{ marca.avisoTeste }}</p>
    <router-outlet />
    <footer>{{ marca.rodape }}</footer>
  `,
})
export class App {
  protected readonly marca = MARCA;

  constructor() {
    const documento = inject(DOCUMENT);
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => setTimeout(() => documento.querySelector('h1')?.focus({ preventScroll: true })));
  }
}
