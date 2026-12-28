import { InjectionToken } from '@angular/core';
import { Estoque } from './modelos';

export interface EstoqueRepository {
  carregar(): Promise<Estoque>;
}

export const ESTOQUE_REPOSITORY = new InjectionToken<EstoqueRepository>('EstoqueRepository');
