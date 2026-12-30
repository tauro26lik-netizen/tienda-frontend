import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, Usuario } from '../service/auth';

@Component({
  selector: 'app-registrarse',
  imports: [CommonModule, FormsModule],
  templateUrl: './registrarse.html',
  styleUrl: './registrarse.css'
})
export class RegistrarseComponent implements OnInit {
  nombre = '';
  email = '';
  password = '';

  usuarios: Usuario[] = [];
  cargando = false;
  mensaje = '';
  tipoMensaje: 'exito' | 'error' | '' = '';
  ultimoRegistradoId: number | null = null;

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.auth.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.cargando = false;
      },
      error: (err) => {
        this.cargando = false;
        this.mostrarMensaje(this.extraerError(err, 'No se pudo cargar la lista de usuarios.'), 'error');
      }
    });
  }

  registrar(): void {
    const errores = this.validar();
    if (errores.length) {
      this.mostrarMensaje(errores.join(' '), 'error');
      return;
    }

    this.auth.register(this.nombre.trim(), this.email.trim(), this.password).subscribe({
      next: (res) => {
        this.mostrarMensaje(res?.msg || 'Usuario registrado correctamente', 'exito');
        this.ultimoRegistradoId = res?.data?.id ?? null;
        this.nombre = '';
        this.email = '';
        this.password = '';
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mostrarMensaje(this.extraerError(err, 'Error al registrar el usuario.'), 'error');
      }
    });
  }

  private validar(): string[] {
    const errs: string[] = [];
    if (!this.nombre.trim()) errs.push('El nombre es obligatorio.');
    if (!this.email.trim()) errs.push('El correo es obligatorio.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) errs.push('El correo no es válido.');
    if (!this.password) errs.push('La contraseña es obligatoria.');
    else if (this.password.length < 6) errs.push('La contraseña debe tener al menos 6 caracteres.');
    return errs;
  }

  private mostrarMensaje(texto: string, tipo: 'exito' | 'error'): void {
    this.mensaje = texto;
    this.tipoMensaje = tipo;
    setTimeout(() => {
      if (this.mensaje === texto) {
        this.mensaje = '';
        this.tipoMensaje = '';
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
