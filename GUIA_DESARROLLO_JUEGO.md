# Guía de Desarrollo: Juego de Matemáticas para Niños con TDA/TDAH (10-12 años)

## 🧠 Parte 1: Fundamentos Neurocognitivos en el Diseño (UX/UI)

Como equipo de desarrollo, el primer principio que deben internalizar es que **menos es más**. El cerebro de un niño de 10-12 años con TDAH se sobreestimula rápidamente y padece de fatiga cognitiva si se le exige retener múltiples elementos en su memoria de trabajo. 

### 1.1. Atención Corta y Fluctuante (El factor tiempo)
*   **Mecánica Core**: Sesiones de **1 a 3 minutos máximo**.
*   **UI/UX**: Implementar un temporizador visual de progreso (una barra que avanza o un sol moviéndose), en lugar de números corriendo hacia atrás que pueden generar ansiedad.
*   **Transiciones**: Entre misiones, la transición debe ser rápida, sin tiempos muertos que inviten a abandonar el juego.

### 1.2. Memoria de Trabajo Limitada (Clean UI)
*   **Layout**: Solo un estímulo activo por pantalla. **Nunca** una lista de operaciones. 
*   **Regla de Oro Dev**: En el componente de la pantalla, pasen a la vista solo 1 operación a la vez (ej. `currentMission: MathProblem`).
*   **Diseño Limpio**: El fondo no debe ser ruidoso. Usar de técnica de desenfoque (blur) si hay animaciones de fondo, o fondos de colores sólidos pastel durante la resolución de problemas.

### 1.3. Recompensa Inmediata y Sistema de Dopamina
*   **Lógica de Recompensa**: Al acierto, debe haber un feedback en **menos de 300ms** (animación de brillo especial, sonido ascendente, vibración si es móvil).
*   **Monedas/Coleccionables**: Entregar monedas o medallas *inmediatamente* tras el acierto en pantalla, que viajen hacia el contador.

### 1.4. Multimodalidad Sensorial
*   **Visual + Auditivo + Kinestésico**: Leer "6 cajas de 4 frutas" debe acompañarse de una voz (pueden usar la Web Speech API del navegador o clips grabados) y la aparición secuencial de las cajas con frutas. Posibilidad de arrastrar la respuesta (Drag & Drop) en lugar de solo teclearla (el movimiento físico ayuda al foco).

### 1.5. El Error como Oportunidad (Sin castigo)
*   **Manejo de Errores**: Si el niño falla, no usar cruces rojas gigantes ni sonidos de buzzer (`BZZZT`). 
*   **Andamiaje (Scaffolding)**: 
    *   *Intento 1 fallido*: Sonido suave de "boing".
    *   *UI Reactiva*: El personaje en pantalla se rasca la cabeza amistosamente, y la UI desglosa visualmente el problema. Mostrar cómo 6×4 se transforma en (6×2 = 12) y (6×2 = 12), 12+12 = 24.

---

## 💻 Parte 2: Arquitectura y Pila Tecnológica

Usar **Angular** junto a **Firebase** es una excelente elección para este caso de uso: Angular permite construir una Single Page Application (SPA) sumamente estructurada, reactiva e instalable como PWA (Progressive Web App), ideal para tablets; Firebase nos da backend instantáneo y bases de datos en tiempo real.

### 2.1. ¿Por qué Angular?
*   **Componentización Fuerte**: Ideal para encapsular la lógica del problema (`ChallengeComponent`) de la lógica del mundo (`WorldMapComponent`).
*   **RxJS (Revestimiento Reactivo)**: Manejar temporizadores de estado de juego, suscripciones a eventos de la base de datos y animaciones fluídas de una manera asíncrona es sumamente nativo con RxJS.
*   **Angular Animations**: Para desarrollar microinteracciones fluidas directamente orquestadas por el estado (`*ngIf`, `*ngFor`).

### 2.2. ¿Por qué Firebase?
*   **Firestore**: Guardar de forma silenciosa e instantánea el progreso (analíticas invisibles).
*   **Authentication (Registro e Ingreso)**: Soporte nativo y seguro para registro con **Email, Contraseña y Nombre de Usuario (Perfil)**. Esto permite resguardar el progreso de cada niño e identificarlo al analizar los datos. Firebase se encarga nativamente de recuperar claves u ocultar contraseñas.
*   **Control de Acceso (Tutor/Admin)**: A través de los *Custom Claims* de Firebase Auth (asignando un rol de `admin` al usuario) o mediante un nodo específico en `Firestore`, se puede validar de forma perimetral que un docente o terapeuta acceda exclusivamente a ver el rendimiento sin tener que jugar la aplicación.
*   **Cloud Functions**: (Opcional pero recomendado) Procesar en el backend qué tablas fallan constantemente para "servirles" una misión de rescate oculta en la próxima sesión y afianzar esa tabla en específico.

---

## 🔧 Parte 3: Estructura Técnica Propuesta

### Modelo de Datos (Firestore)

A diferencia de apps comunes, no solo guardamos *puntos*, guardamos el *análisis de aprendizaje*:

```json
// Collection: users -> Document: {userId}
{
  "nickname": "Alex",
  "totalStars": 45,
  "currentWorld": "ocean",
  "learningStats": {
    "table_6": { "successRate": 0.40, "averageTimeSeconds": 8.5 },
    "table_4": { "successRate": 0.90, "averageTimeSeconds": 3.2 }
  }
}
```

```json
// Oportunidad de Mejora Dinámica:
// Si detectamos en el frontend o con una Cloud Function que el successRate 
// de table_6 baja, la próxima misión se genera priorizando factor '6'.
```

```json
// Oportunidad de Administración (Tutor)
// Collection: roles -> Document: {userId_del_admin}
{
  "role": "admin",
  "assignedStudents": ["id_Alex", "id_Maria"] 
}
```

### Componentes Sugeridos en Angular

1.  **`GameService` / `StateService` (RxJS BehaviorSubjects)**:
    Mantendrá el estado *global* sin pasar complejas dependencias (estado de la misión actual, tiempo, puntos). Este servicio decide dinámicamente el próximo problema basándose en el nivel del usuario.

2.  **`AuthComponent` & `AdminDashboardComponent`**:
    *   `AuthComponent`: Pantalla de registro de cuenta simple. El Router de Angular decide si el que se loguea es niño (va al mapa) o admin (va a las métricas).
    *   `AdminDashboardComponent`: Un panel protegido por *Route Guards* (`canActivate`). Solo el profesor o médico ingresa aquí. Se trae en tiempo real (gracias al socket de Firebase) las métricas del `successRate` por alumno, permitiendo intervenir en aquellas multiplicaciones donde el paciente tiene bloqueos.

3.  **`WorldNavigationComponent`**:
    Menú de selección de mundo sin saturación. 3 grandes botones o zonas tocables.

4.  **`MissionCanvasComponent`**:
    El contenedor de la partida (2 minutos). Administra la progresión general de la misión.
    *   Contiene el *Timer Progress Bar*.
    *   Recibe: `PreguntaActual`.

4.  **`InteractiveProblemComponent`**:
    El núcleo educativo. Transformamos la "tabla" en contexto.
    *   *Estado Inicial*: Presenta el desafío (Ej. "Pon 4 manzanas en 6 cestas").
    *   *Animaciones*: Usa Angular Animations cuando la respuesta es correcta.
    *   *Desglose por error*: Si `(wrongAttempts > 0)`, activa el renderizado condicional de una herramienta visual para sumar o descomponer (Ej. mostrar 2 cestas juntas, y luego otras 2...).

### Implementación del Algoritmo del Problema (TypeScript)

Para evitar repeticiones planas (6x1, 6x2), el servicio generador de enunciados debería tener un diseño parecido a esto:

```typescript
interface MathProblem {
  factorA: number;
  factorB: number;
  contextType: 'groups' | 'array' | 'repeatedAddition';
  sceneryItemSingular: string; // "fruta"
  sceneryContainer: string;    // "caja"
  solved: boolean;
}

generateProblem(focusTable: number): MathProblem {
  // Lógica para variar el segundo factor y el contexto narrativo (frutas, rocas espaciales...)
}
```

---

## 🚀 Plan de Acción para el Equipo (Siguientes Pasos)

1.  **Kick-off PWA**: Inicializar el proyecto con `ng new math-game`, añadir soporte PWA (`ng add @angular/pwa`) y conectar Firebase (`ng add @angular/fire`).
2.  **Prototipaje UI**: Creen un prototipo del *InteractiveProblemComponent* SIN BASE DE DATOS. Prueben si las animaciones de feedback se sienten instantáneas y gratificantes.
3.  **Motor de Generación de Problemas**: Desarrollen el servicio que toma una tabla (ej. Tabla del 7) y genera 5 escenarios visuales distintos en vez de 5 preguntas de texto vacío.
4.  **Manejo de Errores Constructivo**: Diseñen la vista de "Andamiaje". Cuando un niño falla, el componente debe saber presentar la multiplicación distribuida (ej. `7 x 4` => Mostrar visualmente que son dos grupos de `7 x 2`).

**Recuerda, desarrolladores:** El código no solo debe compilar o ser escalable. En este juego, la latencia de las animaciones, los colores elegidos y el texto evitado, son literalmente la diferencia entre empoderar al niño o frustrarlo escolarmente.
