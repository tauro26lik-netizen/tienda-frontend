import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto, ProductoService } from '../service/producto';
import { AuthService } from '../service/auth';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-productos',
  styleUrl: './productos.css',
  templateUrl: './productos.html',
})
export class ProductosComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  productos: Producto[] = [];

  busqueda = '';
  mostrandoFormulario = false;
  editandoId: number | null = null;

  nombre = '';
  precio: number | null = null;
  stock: number | null = null;

  cargando = false;
  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';
  errores: string[] = [];

  // login rapido (para poder usar CRUD protegido por token)
  mostrarLogin = false;
  loginEmail = '';
  loginPassword = '';
  loginNombre = '';
  modoRegistro = false;

  constructor(
    private productoService: ProductoService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  get productosFiltrados(): Producto[] {
    const texto = this.busqueda.trim().toLowerCase();
    if (!texto) return this.productos;
    return this.productos.filter((p) => p.nombre.toLowerCase().includes(texto));
  }

  cargarProductos(): void {
    this.cargando = true;
    this.productoService.listar().subscribe({
      next: (data) => {
        this.productos = data;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.cargando = false;
        this.mostrarMensaje(this.extraerError(err, 'No se pudo cargar la lista de productos.'), 'error');
      }
    });
  }

  nuevoProducto(): void {
    this.editandoId = null;
    this.nombre = '';
    this.precio = null;
    this.stock = null;
    this.errores = [];
    this.mostrandoFormulario = true;
  }

  editar(producto: Producto): void {
    this.editandoId = producto.id ?? null;
    this.nombre = producto.nombre;
    this.precio = Number(producto.precio);
    this.stock = Number(producto.stock);
    this.errores = [];
    this.mostrandoFormulario = true;
  }

  eliminar(producto: Producto): void {
    if (!producto.id) return;
    const ok = confirm(`¿Seguro que deseas eliminar "${producto.nombre}"?`);
    if (!ok) return;

    this.productoService.eliminar(producto.id).subscribe({
      next: (res) => {
        this.mostrarMensaje(res.msg || 'Producto eliminado correctamente', 'exito');
        this.cargarProductos();
      },
      error: (err) => {
        this.mostrarMensaje(this.extraerError(err, 'Error al eliminar el producto.'), 'error');
      }
    });
  }

  guardar(): void {
    this.errores = this.validarFormulario();
    if (this.errores.length) return;

    const payload: Producto = {
      nombre: this.nombre.trim(),
      precio: Number(this.precio),
      stock: Number(this.stock)
    };

    if (this.editandoId !== null) {
      this.productoService.actualizar(this.editandoId, payload).subscribe({
        next: (res) => {
          this.mostrandoFormulario = false;
          this.mostrarMensaje(res.msg || 'Producto actualizado correctamente', 'exito');
          this.cargarProductos();
        },
        error: (err) => {
          this.mostrarMensaje(this.extraerError(err, 'Error al actualizar el producto.'), 'error');
        }
      });
    } else {
      this.productoService.crear(payload).subscribe({
        next: (res) => {
          this.mostrandoFormulario = false;
          this.mostrarMensaje(res.msg || 'Producto creado correctamente', 'exito');
          this.cargarProductos();
        },
        error: (err) => {
          this.mostrarMensaje(this.extraerError(err, 'Error al crear el producto.'), 'error');
        }
      });
    }
  }

  cancelar(): void {
    this.mostrandoFormulario = false;
    this.errores = [];
  }

  validarFormulario(): string[] {
    const errs: string[] = [];
    if (!this.nombre || !this.nombre.trim()) errs.push('El nombre es obligatorio.');
    else if (this.nombre.trim().length < 2) errs.push('El nombre debe tener al menos 2 caracteres.');

    if (this.precio === null || this.precio === undefined || (this.precio as any) === '') errs.push('El precio es obligatorio.');
    else if (Number(this.precio) <= 0) errs.push('El precio debe ser mayor a 0.');

    if (this.stock === null || this.stock === undefined || (this.stock as any) === '') errs.push('El stock es obligatorio.');
    else if (!Number.isInteger(Number(this.stock)) || Number(this.stock) < 0) errs.push('El stock debe ser un entero mayor o igual a 0.');
    return errs;
  }

  iniciarSesion(): void {
    if (!this.loginEmail || !this.loginPassword) {
      this.mostrarMensaje('Ingresa correo y contraseña para iniciar sesión.', 'error');
      return;
    }
    this.auth.login(this.loginEmail, this.loginPassword).subscribe({
      next: (res) => {
        this.mostrarLogin = false;
        this.loginPassword = '';
        this.mostrarMensaje(res.msg || 'Sesión iniciada.', 'exito');
      },
      error: (err) => this.mostrarMensaje(this.extraerError(err, 'No se pudo iniciar sesión.'), 'error')
    });
  }

  registrar(): void {
    if (!this.loginNombre || !this.loginEmail || !this.loginPassword) {
      this.mostrarMensaje('Completa nombre, correo y contraseña para registrarte.', 'error');
      return;
    }
    this.auth.register(this.loginNombre, this.loginEmail, this.loginPassword).subscribe({
      next: () => {
        this.modoRegistro = false;
        this.loginPassword = '';
        this.mostrarMensaje('Usuario registrado. Ahora inicia sesión.', 'exito');
      },
      error: (err) => this.mostrarMensaje(this.extraerError(err, 'No se pudo registrar el usuario.'), 'error')
    });
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.mostrarMensaje('Sesión cerrada.', 'exito');
  }

  private mostrarMensaje(texto: string, tipo: 'exito' | 'error'): void {
    this.mensaje = texto;
    this.tipoMensaje = tipo;
    this.cdr.markForCheck();
    setTimeout(() => {
      if (this.mensaje === texto) {
        this.mensaje = '';
        this.tipoMensaje = '';
        this.cdr.markForCheck();
      }
    }, 3500);
  }

  private extraerError(err: any, fallback: string): string {
    if (err?.error?.msg) return err.error.msg;
    if (err?.error?.message) return err.error.message;
    if (err?.status === 0) return 'No se pudo conectar con el servidor. Verifica que el backend esté encendido.';
    return fallback;
  }
}