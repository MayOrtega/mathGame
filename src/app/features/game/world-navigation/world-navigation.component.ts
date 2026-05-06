import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameSessionService } from '../../../core/services/game-session.service';
import { Auth, signOut } from '@angular/fire/auth';

interface WorldConfig {
  id: string;
  name: string;
  icon: string;
  colorClass: string;
  locked: boolean;
}

@Component({
  selector: 'app-world-navigation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './world-navigation.component.html',
  styleUrl: './world-navigation.component.scss'
})
export class WorldNavigationComponent implements OnInit {
  private router = inject(Router);
  private gameSession = inject(GameSessionService);
  private auth = inject(Auth);

  async logout() {
    await signOut(this.auth);
    this.router.navigate(['/auth']);
  }

  worlds: WorldConfig[] = [
    { id: 'forest', name: 'Bosque Mágico', icon: '🌲', colorClass: 'card-forest', locked: false },
    { id: 'ocean', name: 'Océano Profundo', icon: '🌊', colorClass: 'card-ocean', locked: false },
    { id: 'space', name: 'Misión Espacial', icon: '🚀', colorClass: 'card-space', locked: false }
  ];

  ngOnInit() {
    this.worlds.forEach(w => {
      w.locked = !this.gameSession.isWorldUnlocked(w.id);
    });
  }

  selectWorld(worldId: string, isLocked: boolean) {
    if (isLocked) {
      alert('¡Aún no tienes suficiente magia! Completa las 10 misiones del mundo anterior primero. 🔒');
      return;
    }
    
    if (worldId === 'space') {
      this.router.navigate(['/space-jumper']);
    } else if (worldId === 'ocean') {
      this.router.navigate(['/ocean']);
    } else {
      this.router.navigate(['/forest']);
    }
  }
}
