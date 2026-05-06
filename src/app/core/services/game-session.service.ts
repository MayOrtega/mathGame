import { Injectable } from '@angular/core';

export interface MathProblem {
  context: string;
  question: string;
  factorA: number;
  factorB: number;
  answer: number;
  options: number[];
  emoji: string;
}

export interface MathTip {
  emoji: string;
  title: string;
  body: string;
}

@Injectable({
  providedIn: 'root'
})
export class GameSessionService {
  
  // Nivel predeterminado (después se bindea al firestore del usuario validado)
  unlockedLevel = 1;

  // Lógica de dificultad progresiva sugerida
  private levelConfig: Record<string, { level: number, tables: number[], emojis: string[] }> = {
    'forest': { level: 1, tables: [2, 3, 4], emojis: ['🍎', '🍄', '🦊', '🐿️'] },
    'ocean':  { level: 2, tables: [5, 6], emojis: ['🐟', '🐙', '🦈', '🐚'] },
    'space':  { level: 3, tables: [7, 8, 9], emojis: ['🚀', '🌟', '👾', '🌍'] }
  };

  // ─── Tips de multiplicación por mundo ──────────────────────────────────
  private worldTips: Record<string, { welcome: MathTip, midGame: MathTip[] }> = {
    'forest': {
      welcome: {
        emoji: '🌲',
        title: '¡Bienvenido al Bosque Mágico!',
        body: '💡 Tip: Multiplicar por 2 es lo mismo que sumar el número consigo mismo. Por ejemplo: 7 × 2 = 7 + 7 = 14. ¡Así de fácil!'
      },
      midGame: [
        {
          emoji: '🧠',
          title: '¡Truco para la tabla del 2!',
          body: 'Si multiplicas cualquier número por 2, el resultado siempre es un número par (termina en 0, 2, 4, 6 u 8). ¡Verifica tu respuesta con este truco!'
        },
        {
          emoji: '✨',
          title: '¡Truco para la tabla del 3!',
          body: 'Para saber si un número es múltiplo de 3, suma todos sus dígitos. Si la suma es divisible entre 3, ¡el número también lo es! Ejemplo: 27 → 2+7 = 9 → ¡Sí es múltiplo de 3!'
        },
        {
          emoji: '🎯',
          title: '¡Truco para la tabla del 4!',
          body: 'Multiplicar por 4 es multiplicar por 2 ¡dos veces! Por ejemplo: 6 × 4 = (6 × 2) × 2 = 12 × 2 = 24. ¡Divide el problema en pasos!'
        }
      ]
    },
    'ocean': {
      welcome: {
        emoji: '🌊',
        title: '¡Bienvenido al Océano Profundo!',
        body: '💡 Tip: Cuando multiplicas por 5, el resultado SIEMPRE termina en 0 o en 5. Si el número es par, termina en 0. Si es impar, termina en 5. ¡Recuérdalo!'
      },
      midGame: [
        {
          emoji: '🐠',
          title: '¡Truco rápido para ×5!',
          body: 'Multiplicar por 5 es lo mismo que multiplicar por 10 y dividir entre 2. Ejemplo: 8 × 5 = (8 × 10) ÷ 2 = 80 ÷ 2 = 40. ¡Más fácil!'
        },
        {
          emoji: '🦀',
          title: '¡Truco para la tabla del 6!',
          body: 'Cuando multiplicas un número par por 6, el resultado termina en el mismo dígito. Ejemplo: 2×6=12, 4×6=24, 6×6=36, 8×6=48. ¡Mira el último dígito!'
        },
        {
          emoji: '🐬',
          title: '¡Los dedos ayudan!',
          body: 'Para ×5: levanta tus dos manos. Cada dedo vale 5. Cuenta de 5 en 5 usando tus dedos: 5, 10, 15, 20... ¡Es como contar monedas de 5!'
        }
      ]
    },
    'space': {
      welcome: {
        emoji: '🚀',
        title: '¡Bienvenido a la Misión Espacial!',
        body: '💡 Tip: Para la tabla del 9, usa el truco de los dedos: levanta tus 10 dedos, baja el dedo número N. Los dedos a la izquierda son las decenas y los de la derecha las unidades. Ejemplo: 9×3 → baja el dedo 3 → 2 dedos izquierda, 7 derecha → ¡27!'
      },
      midGame: [
        {
          emoji: '👾',
          title: '¡Truco mágico del 9!',
          body: 'En la tabla del 9, los dígitos del resultado SIEMPRE suman 9. Ejemplo: 9×4=36 → 3+6=9, 9×7=63 → 6+3=9. ¡Úsalo para verificar!'
        },
        {
          emoji: '🌟',
          title: '¡Truco para la tabla del 8!',
          body: 'Multiplicar por 8 es multiplicar por 2, tres veces seguidas. Ejemplo: 7×8 = (7×2)×2×2 = 14×2×2 = 28×2 = 56. ¡Paso a paso!'
        },
        {
          emoji: '🌍',
          title: '¡Truco para la tabla del 7!',
          body: 'La tabla del 7 tiene un patrón: 7, 14, 21, 28, 35, 42, 49, 56, 63, 70. Fíjate que las unidades bajan: 7, 4, 1, 8, 5, 2, 9, 6, 3, 0. ¡Memoriza el ritmo!'
        }
      ]
    }
  };

  /** Obtiene el tip de bienvenida para un mundo */
  getWelcomeTip(worldId: string): MathTip | null {
    return this.worldTips[worldId]?.welcome ?? null;
  }

  /** Obtiene un tip aleatorio de mid-game para un mundo */
  getMidGameTip(worldId: string): MathTip | null {
    const tips = this.worldTips[worldId]?.midGame;
    if (!tips || tips.length === 0) return null;
    return tips[Math.floor(Math.random() * tips.length)];
  }

  generateQuestionsForWorld(worldId: string, count: number = 10): MathProblem[] {
    const config = this.levelConfig[worldId];
    if (!config) return [];

    let questions: MathProblem[] = [];
    for(let i = 0; i < count; i++) {
        const table = config.tables[Math.floor(Math.random() * config.tables.length)];
        const multiplier = Math.floor(Math.random() * 10) + 1;
        const answer = table * multiplier;
        const emoji = config.emojis[Math.floor(Math.random() * config.emojis.length)];
        
        // Contexto verbal ayuda a anclar el problema
        const context = `Tenemos ${table} cajas, y cada una guarda ${multiplier} ${emoji}.`;
        const question = `¿Cuántos ${emoji} tenemos en total?`;

        let options = [answer];
        // Respuestas múltiples falsas pero lógicas
        options.push(answer + table); // Si sumó de más
        options.push(Math.max(1, answer - multiplier)); // Si le faltó sumar uno
        
        // Barajamos opciones (Fisher-Yates)
        options = options.sort(() => Math.random() - 0.5);

        questions.push({ factorA: table, factorB: multiplier, answer, context, question, options, emoji });
    }

    return questions;
  }

  isWorldUnlocked(worldId: string): boolean {
    const config = this.levelConfig[worldId];
    if (!config) return false;
    return this.unlockedLevel >= config.level;
  }

  unlockNextLevel() {
    this.unlockedLevel++;
    console.log("¡Mundo Siguiente Desbloqueado! Nivel Actual:", this.unlockedLevel);
    // TODO: Enlazar setDoc('users/uid', { highestUnlockedWorld: this.unlockedLevel }, { merge: true })
  }
}
