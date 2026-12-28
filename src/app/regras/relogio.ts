import { InjectionToken } from '@angular/core';

export const RELOGIO = new InjectionToken<() => Date>('Relogio', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
