import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { Consulta } from './regras/consulta';
import { Inicio } from './telas/inicio';
import { Lista } from './telas/lista';
import { NaoEncontrado } from './telas/nao-encontrado';
import { Resultado } from './telas/resultado';

const comConsulta = () => !!inject(Consulta).resultado() || inject(Router).createUrlTree(['/']);
const comRemedio = () => !!inject(Consulta).aberto() || inject(Router).createUrlTree(['/']);

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'lista', component: Lista, canActivate: [comConsulta] },
  { path: 'nao-encontrado', component: NaoEncontrado, canActivate: [comConsulta] },
  { path: 'resultado', component: Resultado, canActivate: [comRemedio] },
  { path: '**', redirectTo: '' },
];
