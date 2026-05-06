import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCRgKA6BNVx1vCyiiD73rfwiSdI_T12hSQ",
  authDomain: "app-math-6ce2e.firebaseapp.com",
  projectId: "app-math-6ce2e",
  storageBucket: "app-math-6ce2e.firebasestorage.app",
  messagingSenderId: "736775588205",
  appId: "1:736775588205:web:008e937d7e7893c4623264"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore())
  ]
};
