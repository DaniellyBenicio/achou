import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { ESTOQUE_REPOSITORY } from './dados/estoque-repository';
import { JsonEstoqueRepository } from './dados/json-estoque-repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() }),
    { provide: ESTOQUE_REPOSITORY, useClass: JsonEstoqueRepository },
  ],
};
