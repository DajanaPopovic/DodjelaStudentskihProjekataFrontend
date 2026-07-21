# Praksa Frontend (Angular)

Angular 18 (standalone components) frontend za Praksa.API backend.

## Pokretanje

```bash
npm install
npm start
```

Aplikacija se pokreće na `http://localhost:4200`.

**Backend mora raditi na `http://localhost:5286`** (podešeno u `src/environments/environment.ts`).
Ako ti backend radi na drugom portu, promijeni `apiUrl` u tom fajlu.

## Struktura

```
src/app/
  core/
    models/       - TypeScript interfejsi koji odgovaraju backend DTO-ovima
    services/     - HTTP servisi (StudentService, ProjectService, MentorService)
    helpers/      - error.helper.ts za parsiranje grešaka sa backenda
  features/
    students/     - lista studenata + forma + dodjela/uklanjanje projekta
    projects/     - lista projekata + forma
    mentors/      - lista mentora + forma
  app.component.ts   - layout sa sidebar navigacijom
  app.routes.ts       - routing (/studenti, /projekti, /mentori)
```

## Stranice

- **/projekti** — pregled projekata (naziv, mentor, popunjenost, status), kreiranje novog projekta
- **/studenti** — pregled studenata, kreiranje, dodjela/uklanjanje projekta
- **/mentori** — pregled mentora, kreiranje (brisanje mentora briše i njegove projekte, backend cascade)

## CORS

Backend već ima `AllowAll` CORS politiku podešenu u `Program.cs`, tako da nema dodatnih podešavanja potrebnih za razvoj.
