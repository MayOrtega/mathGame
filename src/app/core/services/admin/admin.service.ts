import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc } from '@angular/fire/firestore';
import { Auth, createUserWithEmailAndPassword, updateProfile } from '@angular/fire/auth';

// Importar EmailJS cuando esté instalado:
// import emailjs from '@emailjs/browser';

export interface TutorProfile {
  tutorEmail: string;
  tutorName: string;
  invitationCodes: string[];
  createdAt: number;
  role: 'tutor';
}

export interface StudentProfile {
  username: string;
  tutorEmail: string;
  invitationCode: string;
  role: 'student';
  metrics: {
    worldsCompleted: string[];
    totalPlayTime: number; // en segundos
    sessionsCount: number;
    lastSessionDate: number;
    worldProgress: {
      [world: string]: {
        completed: boolean;
        attempts: number;
        successRate: number;
        averageResponseTime: number;
        totalTimeSpent: number;
      };
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);

  // Generar código de invitación único
  generateInvitationCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  // Registrar tutor
  async registerTutor(email: string, password: string, name: string): Promise<{ uid: string; code: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });

      const invitationCode = this.generateInvitationCode();

      await setDoc(doc(this.firestore, `tutors/${userCredential.user.uid}`), {
        tutorEmail: email,
        tutorName: name,
        invitationCodes: [invitationCode],
        createdAt: Date.now(),
        role: 'tutor'
      } as TutorProfile);

      return { uid: userCredential.user.uid, code: invitationCode };
    } catch (error) {
      throw error;
    }
  }

  // Enviar email de invitación con contraseña provisoria
  async sendInvitationEmail(tutorEmail: string, studentName: string, provisionalPassword: string, invitationCode: string): Promise<void> {
    try {
      // Configurar EmailJS (descomenta cuando instales @emailjs/browser)
      // await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
      //   to_email: tutorEmail,
      //   student_name: studentName,
      //   provisional_password: provisionalPassword,
      //   invitation_code: invitationCode,
      //   app_url: window.location.origin
      // });

      console.log('Email simulado enviado a:', tutorEmail);
      console.log('Contraseña provisoria:', provisionalPassword);
      console.log('Código de invitación:', invitationCode);
    } catch (error) {
      console.error('Error enviando email:', error);
      throw error;
    }
  }

  // Validar código de invitación
  async validateInvitationCode(code: string): Promise<{ valid: boolean; tutorEmail: string }> {
    try {
      const tutorsRef = collection(this.firestore, 'tutors');
      const q = query(tutorsRef, where('invitationCodes', 'array-contains', code));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        return { valid: false, tutorEmail: '' };
      }

      const tutor = snapshot.docs[0].data() as TutorProfile;
      return { valid: true, tutorEmail: tutor.tutorEmail };
    } catch (error) {
      throw error;
    }
  }

  // Obtener estudiantes de un tutor
  async getTutorStudents(tutorEmail: string): Promise<Array<{ uid: string; data: StudentProfile }>> {
    try {
      const studentsRef = collection(this.firestore, 'users');
      const q = query(studentsRef, where('tutorEmail', '==', tutorEmail));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        uid: doc.id,
        data: doc.data() as StudentProfile
      }));
    } catch (error) {
      throw error;
    }
  }

  // Actualizar métricas de estudiante
  async updateStudentMetrics(studentUid: string, world: string, metrics: any): Promise<void> {
    try {
      const studentRef = doc(this.firestore, `users/${studentUid}`);
      const studentDoc = await getDoc(studentRef);
      
      if (!studentDoc.exists()) throw new Error('Estudiante no encontrado');

      const student = studentDoc.data() as StudentProfile;
      const worldMetrics = student.metrics.worldProgress[world] || {
        completed: false,
        attempts: 0,
        successRate: 0,
        averageResponseTime: 0,
        totalTimeSpent: 0
      };

      await updateDoc(studentRef, {
        'metrics.worldProgress': {
          ...student.metrics.worldProgress,
          [world]: {
            ...worldMetrics,
            ...metrics,
            attempts: (worldMetrics.attempts || 0) + 1
          }
        },
        'metrics.lastSessionDate': Date.now(),
        'metrics.sessionsCount': (student.metrics.sessionsCount || 0) + 1
      });
    } catch (error) {
      throw error;
    }
  }

  // Obtener reporte completo de un estudiante
  async getStudentReport(studentUid: string): Promise<StudentProfile> {
    try {
      const studentRef = doc(this.firestore, `users/${studentUid}`);
      const snapshot = await getDoc(studentRef);

      if (!snapshot.exists()) throw new Error('Estudiante no encontrado');
      return snapshot.data() as StudentProfile;
    } catch (error) {
      throw error;
    }
  }
}
