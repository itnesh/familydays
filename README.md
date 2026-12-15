# FamilyDays

Private Web-App zur Kostenaufteilung in den Ferien. PWA fürs Smartphone, Login mit Google, Daten in Firestore, Belegscan mit Gemini. Kein Build.

- Gehostet auf GitHub Pages: https://itnesh.github.io/familydays/
- `app.js` Oberfläche und Rechenlogik (Beträge in Rappen)
- `cloud.js` Login, Firestore, Gemini
- `config.js` Firebase-Konfiguration, reCAPTCHA-Schlüssel, Modelle (alles öffentlich, keine Geheimnisse)
- Daten: `familie/main/{ferien, personen, ausgaben, zahlungen, fotos}`
- Zugriff: nur die in den Firestore-Regeln freigegebenen Google-Konten. Die Regeln liegen bewusst nur in der Firebase Console.

## Update
Nach Änderungen an `app.js` oder `style.css` die Nummer `?v=` in `index.html` und `sw.js` sowie den Cache-Namen `familydays-vN` in `sw.js` erhöhen und pushen.
