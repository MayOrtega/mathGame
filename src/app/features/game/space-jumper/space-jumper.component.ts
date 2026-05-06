import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameSessionService, MathProblem, MathTip } from '../../../core/services/game-session.service';

@Component({
  selector: 'app-space-jumper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './space-jumper.component.html',
  styleUrl: './space-jumper.component.scss'
})
export class SpaceJumperComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private gameSession = inject(GameSessionService);

  questions: MathProblem[] = [];
  currentIndex: number = 0;
  
  characterState: 'idle' | 'jumping' | 'falling' | 'celebrating' = 'idle';
  heroY: number = 50; 
  heroX: number = 50; 
  cameraOffset: number = 0;

  // Audio
  isMuted: boolean = false;
  ambientAudio?: HTMLAudioElement;
  audioStarted: boolean = false; 

  // Tips
  showTip: boolean = false;
  currentTip: MathTip | null = null;
  correctCount: number = 0;
  showCompletionModal: boolean = false;

  ngOnInit() {
    this.initializeAudio();
    this.questions = this.gameSession.generateQuestionsForWorld('space', 10);
    // Mostrar tip de bienvenida
    this.currentTip = this.gameSession.getWelcomeTip('space');
    if (this.currentTip) {
      this.showTip = true;
    }
  }

  ngOnDestroy() {
    this.stopAllAudio();
  }

  dismissTip() {
    this.showTip = false;
    this.currentTip = null;
  }

  initializeAudio() {
    // Audio ambiental del universo (loop continuo)
    this.ambientAudio = new Audio('assets/audio/universo.MP3');
    this.ambientAudio.loop = true;
    this.ambientAudio.volume = 0.2; // 20% volumen (muy suave)
    // No reproducir automáticamente - se inicia en el primer clic
  }

  stopAllAudio() {
    if (this.ambientAudio) {
      this.ambientAudio.pause();
      this.ambientAudio = undefined;
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.ambientAudio) {
      this.ambientAudio.volume = this.isMuted ? 0 : 0.2;
    }
  }

  get currentProblem(): MathProblem {
      return this.questions[this.currentIndex] || {
        context: '', question: '', factorA: 1, factorB: 1, answer: 1, options: [], emoji: ''
      };
  }

  jumpToPlatform(selectedOption: number, platformIndex: number) {
    if (this.characterState !== 'idle' || this.showTip) return;

    // Iniciar música en el primer clic
    if (!this.audioStarted && this.ambientAudio) {
      this.ambientAudio.play().catch(() => {});
      this.audioStarted = true;
    }

    if (selectedOption === this.currentProblem.answer) {
      this.characterState = 'jumping';
      this.correctCount++;
      
      const xMap = [20, 50, 80];
      this.heroX = xMap[platformIndex];
      this.heroY += 300; 

      // Mueve la "cámara" hacia arriba traduciendo todo hacia abajo
      setTimeout(() => {
        this.cameraOffset += 300; 
      }, 200);

      setTimeout(() => {
        this.characterState = 'idle';
        if (this.currentIndex + 1 < this.questions.length) {
          this.currentIndex++;
          // Mostrar tip mid-game cada 5 respuestas correctas
          if (this.correctCount > 0 && this.correctCount % 5 === 0) {
            this.currentTip = this.gameSession.getMidGameTip('space');
            if (this.currentTip) {
              this.showTip = true;
            }
          }
        } else {
          this.characterState = 'celebrating';
          setTimeout(() => {
            this.showCompletionModal = true;
          }, 1000);
        }
      }, 600); 

    } else {
      // Movimiento compensatorio si se equivoca
      this.characterState = 'falling';
      setTimeout(() => { this.characterState = 'idle'; }, 500);
    }
  }

  navigateAfterCompletion() {
    this.showCompletionModal = false;
    this.router.navigate(['/certificate']);
  }

  goBack() {
    this.router.navigate(['/worlds']);
  }
}
