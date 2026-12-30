import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api/productos';

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  obtener(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  crear(producto: Producto): Observable<{ msg: string; data: Producto }> {
    return this.http.post<{ msg: string; data: Producto }>(this.apiUrl, producto);
  }

  actualizar(id: number, producto: Producto): Observable<{ msg: string; data: Producto }> {
    return this.http.put<{ msg: string; data: Producto }>(`${this.apiUrl}/${id}`, producto);
  }

  eliminar(id: number): Observable<{ msg: string }> {
    return this.http.delete<{ msg: string }>(`${this.apiUrl}/${id}`);
  }
}
