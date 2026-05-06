import { Injectable } from '@angular/core';

export interface StudentMetric {
  id: string;
  name: string;
  overallSuccessRate: number;
  averageResponseTime: number; // in seconds
  weakestTable: number; // identifying cognitive bottlenecks
}

@Injectable({
  providedIn: 'root'
})
export class MetricsService {
  // Simulated data for the dashboard until live Firestore hooks are connected
  getSimulatedMetrics(): StudentMetric[] {
    return [
      { id: '1', name: 'Lucas P.', overallSuccessRate: 92, averageResponseTime: 4.5, weakestTable: 8 },
      { id: '2', name: 'Sofía M.', overallSuccessRate: 45, averageResponseTime: 12.0, weakestTable: 7 },
      { id: '3', name: 'Mateo R.', overallSuccessRate: 78, averageResponseTime: 6.2, weakestTable: 6 },
      { id: '4', name: 'Emma C.', overallSuccessRate: 55, averageResponseTime: 8.9, weakestTable: 9 }
    ];
  }
}
