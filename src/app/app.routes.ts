import { Routes } from '@angular/router';
import { InicioComponent } from './inicio/inicio';
import { ProductosComponent } from './productos/productos';
import { Ventas } from './ventas/ventas';
import { RegistrarseComponent } from './registrarse/registrarse';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  {
    path: 'inicio',
    component: InicioComponent,
  },
  {
    path: 'productos',
    component: ProductosComponent,
  },
  {
    path: 'ventas',
    component: Ventas,
  },
  {
    path: 'registrarse',
    component: RegistrarseComponent,
  },
];
