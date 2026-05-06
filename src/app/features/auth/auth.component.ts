import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from '@angular/fire/auth';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss'
})
export class AuthComponent {
  private router = inject(Router);
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  
  isRegistering = false;

  username = '';
  password = '';
  tutorEmail = '';

  errorMessage = '';
  successMessage = '';
  isRedirecting = false;

  toggleMode() {
    this.isRegistering = !this.isRegistering;
    this.errorMessage = '';
    this.successMessage = '';
  }

  async submit() {
    this.errorMessage = '';
    this.successMessage = '';
    // Para simplificar cognitivamente, el niño no memoriza un email. 
    // Usamos el nombre de usuario para construir un identificador UUID interno:
    const sanitizedUsername = this.username.toLowerCase().replace(/[^a-z0-9]/g, '');
    const internalEmail = `${sanitizedUsername}@mathgame.hero`;

    try {
      if (this.isRegistering) {
        if (!this.username || !this.password || !this.tutorEmail) {
          throw new Error('Por favor completa todos los campos.');
        }
        
        // 1. Create Auth Identity
        const userCredential = await createUserWithEmailAndPassword(this.auth, internalEmail, this.password);
        
        // 2. Set Firebase DisplayName
        await updateProfile(userCredential.user, { displayName: this.username });

        // 3. Save additional explicit metrics tracking config in Firestore
        await setDoc(doc(this.firestore, `users/${userCredential.user.uid}`), {
          username: this.username,
          tutorEmail: this.tutorEmail,
          role: 'student',
          metrics: {
            overallSuccessRate: 100, // starting point
            averageResponseTime: 0,
            weakestTable: 0
          }
        });
        
        // Mostrar mensaje de redirección
        this.successMessage = '¡Héroe registrado exitosamente! Redirigiendo al login...';
        this.isRedirecting = true;
        
        // Esperar 2 segundos antes de redirigir
        setTimeout(() => {
          this.router.navigate(['/auth']);
        }, 2000);

      } else {
        if (!this.username || !this.password) {
          throw new Error('Necesitamos tu nombre y tu código mágico.');
        }
        // Identificar usuario
        await signInWithEmailAndPassword(this.auth, internalEmail, this.password);
        
        // Si todo es correcto, viajamos a los mundos
        this.router.navigate(['/worlds']);
      }

    } catch (error: any) {
      // Manejo neuro-amigable de fallos
      this.isRedirecting = false;
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
        this.errorMessage = 'Mmmm, no encontramos ese héroe o el código no concuerda. 🦊';
      } else if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = '¡Ese nombre de héroe ya está en uso! Elige otro nombre genial.';
      } else if (error.code === 'auth/weak-password') {
        this.errorMessage = 'Tu código secreto debe tener al menos 6 caracteres.';
      } else {
        this.errorMessage = error.message || 'Ocurrió un problema mágico.';
      }
    }
  }
}
