import { Routes } from '@angular/router';
import { AuthComponent } from './features/auth/auth.component';
import { AdminDashboardComponent } from './features/admin-dashboard/admin-dashboard.component';
import { TutorRegisterComponent } from './features/admin-dashboard/tutor-register.component';
import { WorldNavigationComponent } from './features/game/world-navigation/world-navigation.component';
import { ForestWalkComponent } from './features/game/forest-walk/forest-walk.component';
import { OceanDiveComponent } from './features/game/ocean-dive/ocean-dive.component';
import { SpaceJumperComponent } from './features/game/space-jumper/space-jumper.component';
import { CertificateComponent } from './features/game/certificate/certificate.component';

export const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  { path: 'auth', component: AuthComponent },
  { path: 'tutor-register', component: TutorRegisterComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent },
  { path: 'worlds', component: WorldNavigationComponent },
  { path: 'forest', component: ForestWalkComponent },
  { path: 'ocean', component: OceanDiveComponent },
  { path: 'space-jumper', component: SpaceJumperComponent },
  { path: 'certificate', component: CertificateComponent },
  { path: '**', redirectTo: 'auth' }
];
