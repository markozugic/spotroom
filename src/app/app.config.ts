import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideFirebaseApp(() => initializeApp({ 
      projectId: "spotroom-984ae", 
      appId: "1:1070282372844:web:e77c45d704c70a30a557c9", 
      storageBucket: "spotroom-984ae.firebasestorage.app", 
      apiKey: "AIzaSyCK92D0T4CDZfdajJc0zRkvoqBpeG-7-v8", 
      authDomain: "spotroom-984ae.firebaseapp.com", 
      messagingSenderId: "1070282372844"
    })), provideAuth(() => getAuth()), provideFirestore(() => getFirestore())
  ]
};
