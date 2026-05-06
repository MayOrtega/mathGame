import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-certificate',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cert-layout animate-slide-up">
      <div class="confetti"></div>
      <div class="diploma-card animate-pop">
        <div class="badge">🦊🏅</div>
        <h1>¡Certificado de Experto!</h1>
        <p class="award-text">Por atravesar el Universo de las Matemáticas, demostrando máxima concentración y valentía.</p>
        <h2 class="hero-name">{{ heroName }}</h2>
        <p class="signature">Maestrías Intergalácticas</p>
        
        <button class="btn-primary" style="margin-top:2.5rem; padding: 1rem 3rem" (click)="goHome()">
          Celebrar en Casa 🚀
        </button>
      </div>
    </div>
  `,
  styles: [`
    .cert-layout {
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #facc15 0%, #a16207 100%);
      padding: 2rem;
    }
    .diploma-card {
      background: white;
      border-radius: 40px;
      padding: 4rem;
      text-align: center;
      max-width: 800px;
      width: 100%;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      border: 8px solid #fef08a;
    }
    .badge { font-size: 7rem; margin-bottom: 1.5rem; }
    h1 { color: #854d0e; font-size: 3.5rem; margin-bottom: 2rem; font-family: var(--font-heading); }
    .award-text { font-size: 1.6rem; color: #713f12; margin-bottom: 2.5rem; line-height: 1.5; }
    .hero-name { font-size: 4rem; color: var(--primary-vivid); text-transform: uppercase; font-weight: 900; margin-bottom: 3rem; border-bottom: 4px dashed #facc15; padding-bottom: 1rem; }
    .signature { font-size: 1.5rem; color: #a16207; font-style: italic; font-weight: 600;}
  `]
})
export class CertificateComponent implements OnInit {
  private router = inject(Router);
  private auth = inject(Auth);

  heroName = 'Viajero Cósmico';

  ngOnInit() {
    // Si viene de Firebase vivo, saca su nombre real
    this.auth.onAuthStateChanged(user => {
      if (user && user.displayName) {
        this.heroName = user.displayName;
      }
    });
  }

  goHome() {
    this.router.navigate(['/worlds']);
  }
}
