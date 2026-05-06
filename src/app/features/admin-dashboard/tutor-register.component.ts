import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin/admin.service';

@Component({
  selector: 'app-tutor-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tutor-register.component.html',
  styleUrl: './tutor-register.component.scss'
})
export class TutorRegisterComponent {
  private router = inject(Router);
  private adminService = inject(AdminService);

  tutorEmail = '';
  tutorPassword = '';
  tutorName = '';
  
  errorMessage = '';
  successMessage = '';
  invitationCode = '';
  isLoading = false;

  async submit() {
    if (!this.tutorEmail || !this.tutorPassword || !this.tutorName) {
      this.errorMessage = 'Por favor completa todos los campos';
      return;
    }

    if (this.tutorPassword.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const result = await this.adminService.registerTutor(
        this.tutorEmail,
        this.tutorPassword,
        this.tutorName
      );

      this.invitationCode = result.code;
      this.successMessage = `¡Bienvenido ${this.tutorName}! Tu código de invitación ha sido generado.`;
      
      setTimeout(() => {
        this.router.navigate(['/admin/dashboard']);
      }, 2000);
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Este correo ya está registrado';
      } else if (error.code === 'auth/weak-password') {
        this.errorMessage = 'Contraseña muy débil';
      } else {
        this.errorMessage = error.message || 'Error al registrar';
      }
    } finally {
      this.isLoading = false;
    }
  }

  goBack() {
    this.router.navigate(['/auth']);
  }
}
