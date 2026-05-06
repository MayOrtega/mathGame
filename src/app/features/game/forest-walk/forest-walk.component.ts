import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameSessionService, MathProblem, MathTip } from '../../../core/services/game-session.service';

@Component({
  selector: 'app-forest-walk',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './forest-walk.component.html',
  styleUrl: './forest-walk.component.scss'
})
export class ForestWalkComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private gameSession = inject(GameSessionService);

  questions: MathProblem[] = [];
  currentIndex: number = 0;
  
  characterState: 'idle' | 'walking' | 'error' = 'idle';
  cameraOffset: number = 0;
  
  // Array de diferentes árboles para cada caja completada
  treeEmojis: string[] = ['🌲', '🌳', '🌴', '🎄', '🌱', '🍃', '🌿', '🌾', '🍀', '🎋'];
  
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
    this.questions = this.gameSession.generateQuestionsForWorld('forest', 10);
    // Mostrar tip de bienvenida
    this.currentTip = this.gameSession.getWelcomeTip('forest');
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
    // Audio ambiental del bosque (loop continuo)
    this.ambientAudio = new Audio('assets/audio/bosque.mp3');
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

  getTreeEmoji(index: number): string {
    return this.treeEmojis[index % this.treeEmojis.length];
  }

  openChest(selectedOption: number) {
    if (this.characterState !== 'idle' || this.showTip) return;

    // Iniciar música en el primer clic
    if (!this.audioStarted && this.ambientAudio) {
      this.ambientAudio.play().catch(() => {});
      this.audioStarted = true;
    }

    if (selectedOption === this.currentProblem.answer) {
      this.characterState = 'walking';
      this.correctCount++;
      
      setTimeout(() => {
        this.cameraOffset -= 400; // Desplaza 400px la camara lateral
      }, 100);

      setTimeout(() => {
        this.characterState = 'idle';
        if (this.currentIndex + 1 < this.questions.length) {
          this.currentIndex++;
          // Mostrar tip mid-game cada 5 respuestas correctas
          if (this.correctCount > 0 && this.correctCount % 5 === 0) {
            this.currentTip = this.gameSession.getMidGameTip('forest');
            if (this.currentTip) {
              this.showTip = true;
            }
          }
        } else {
          this.gameSession.unlockNextLevel();
          this.showCompletionModal = true;
        }
      }, 900);
    } else {
      this.characterState = 'error';
      setTimeout(() => { this.characterState = 'idle'; }, 500);
    }
  }

  navigateAfterCompletion() {
    this.showCompletionModal = false;
    this.router.navigate(['/worlds']);
  }

  goBack() {
    this.router.navigate(['/worlds']);
  }
}
