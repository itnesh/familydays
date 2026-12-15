// Firebase-Konfiguration (öffentlich, kein Geheimnis). Der Zugriffsschutz steckt in den Firestore-Regeln (Firebase Console).
export const FIREBASE = {
  apiKey: 'AIzaSyAD4gnGN_8hGxlB1T6KdonVn1G7Gi4brHk',
  authDomain: 'familydays-b4d86.firebaseapp.com',
  projectId: 'familydays-b4d86',
  storageBucket: 'familydays-b4d86.firebasestorage.app',
  messagingSenderId: '159367614044',
  appId: '1:159367614044:web:0efbfbb53f76fff1ab2099'
};
// reCAPTCHA-Enterprise-Schlüssel für App Check (öffentlich). Ohne diesen Wert funktioniert der Belegscan nicht.
export const RECAPTCHA_KEY = '6LeoIUguAAAAAKnYSpJ98sJY_WnO6eQw2GnV0L0w';
// Modelle im Gratis-Tarif: das zweite wird benutzt, wenn das erste nicht verfügbar ist.
export const MODELLE = ['gemini-4-hydrogen', 'gemini-3.8-flash'];
