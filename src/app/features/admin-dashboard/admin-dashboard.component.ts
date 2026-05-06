import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { AdminService } from '../../core/services/admin/admin.service';

interface StudentSummary {
  uid: string;
  username: string;
  totalPlayTime: number;
  sessionsCount: number;
  lastSessionDate: number;
  worldsCompleted: string[];
  worldProgress: any;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  private router = inject(Router);
  private auth = inject(Auth);
  private adminService = inject(AdminService);
  
  students: StudentSummary[] = [];
  selectedStudent: StudentSummary | null = null;
  tutorName: string = '';
  isLoading = true;
  errorMessage = '';

  ngOnInit() {
    this.loadStudents();
  }

  async loadStudents() {
    try {
      const currentUser = this.auth.currentUser;
      if (!currentUser) {
        this.router.navigate(['/auth']);
        return;
      }

      this.tutorName = currentUser.displayName || 'Tutor';
      const tutorEmail = currentUser.email!;

      const studentsData = await this.adminService.getTutorStudents(tutorEmail);
      
      this.students = studentsData.map(s => ({
        uid: s.uid,
        username: s.data.username,
        totalPlayTime: s.data.metrics.totalPlayTime,
        sessionsCount: s.data.metrics.sessionsCount,
        lastSessionDate: s.data.metrics.lastSessionDate,
        worldsCompleted: s.data.metrics.worldsCompleted || [],
        worldProgress: s.data.metrics.worldProgress || {}
      }));

      this.isLoading = false;
    } catch (error) {
      console.error(error);
      this.errorMessage = 'Error cargando estudiantes';
      this.isLoading = false;
    }
  }

  selectStudent(student: StudentSummary) {
    this.selectedStudent = student;
  }

  clearSelection() {
    this.selectedStudent = null;
  }

  formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }

  getSuccessRate(world: string): number {
    if (!this.selectedStudent?.worldProgress[world]) return 0;
    return this.selectedStudent.worldProgress[world].successRate || 0;
  }

  getWorldAttempts(world: string): number {
    if (!this.selectedStudent?.worldProgress[world]) return 0;
    return this.selectedStudent.worldProgress[world].attempts || 0;
  }

  getLastSessionTime(): string {
    if (!this.selectedStudent?.lastSessionDate) return 'No disponible';
    const date = new Date(this.selectedStudent.lastSessionDate);
    return date.toLocaleDateString('es-ES');
  }

  getProgressBarColor(rate: number): string {
    if (rate >= 80) return '#22c55e';
    if (rate >= 60) return '#facc15';
    return '#f87171';
  }

  logout() {
    this.auth.signOut().then(() => {
      this.router.navigate(['/auth']);
    });
  }
}
