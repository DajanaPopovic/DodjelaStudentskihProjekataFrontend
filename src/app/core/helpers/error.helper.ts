import { HttpErrorResponse } from '@angular/common/http';

export function extractErrorMessage(err: unknown, fallback = 'Došlo je do greške. Pokušaj ponovo.'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object' && 'message' in body && body.message) {
      return String(body.message);
    }
    if (err.status === 0) {
      return 'Backend nije dostupan. Provjeri da li API radi i da li je CORS podešen.';
    }
  }
  return fallback;
}
