import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MentorService } from '../../core/services/mentor.service';
import { ToastService } from '../../core/services/toast.service';
import { extractErrorMessage } from '../../core/helpers/error.helper';
import { Mentor } from '../../core/models/mentor.model';

@Component({
  selector: 'app-mentors-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h2>Mentori</h2>
        <p class="sub">Osobe koje vode projekte i prate rad studenata.</p>
      </div>
      <button class="btn btn-primary" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'Zatvori' : '+ Novi mentor' }}
      </button>
    </header>

    @if (showForm()) {
      <form class="card form-card" [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="field">
            <label>Ime</label>
            <input formControlName="ime" placeholder="npr. Amina" />
            @if (form.controls.ime.touched && form.controls.ime.invalid) {
              <span class="error">Ime je obavezno.</span>
            }
          </div>
          <div class="field">
            <label>Prezime</label>
            <input formControlName="prezime" placeholder="npr. Hodžić" />
            @if (form.controls.prezime.touched && form.controls.prezime.invalid) {
              <span class="error">Prezime je obavezno.</span>
            }
          </div>
          <div class="field">
            <label>Email</label>
            <input formControlName="email" placeholder="ime.prezime@lanaco.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="error">Unesi ispravan email.</span>
            }
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Čuvanje…' : 'Sačuvaj mentora' }}
          </button>
        </div>
      </form>
    }

    <div class="card">
      @if (loading()) {
        <p class="empty">Učitavanje…</p>
      } @else if (mentors().length === 0) {
        <p class="empty">Još nema mentora. Dodaj prvog iznad.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Ime i prezime</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (m of mentors(); track m.id) {
              <tr>
                <td>{{ m.ime }} {{ m.prezime }}</td>
                <td class="mono muted">{{ m.email }}</td>
                <td class="actions">
                  <button class="btn btn-ghost" (click)="remove(m)">Obriši</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }
    .sub { color: var(--ink-soft); font-size: 14px; margin: 4px 0 0; }
    .form-card { padding: 20px; margin-bottom: 20px; }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 4px; }
    .empty { padding: 32px; text-align: center; color: var(--ink-soft); font-size: 14px; }
    .muted { color: var(--ink-soft); }
    .actions { text-align: right; }
    @media (max-width: 700px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class MentorsListComponent implements OnInit {
  private mentorService = inject(MentorService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  mentors = signal<Mentor[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);

  form = this.fb.nonNullable.group({
    ime: ['', Validators.required],
    prezime: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.mentorService.getAll().subscribe({
      next: data => { this.mentors.set(data); this.loading.set(false); },
      error: err => {
        this.loading.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.mentorService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.showForm.set(false);
        this.toast.show('Mentor je dodan.');
        this.load();
      },
      error: err => {
        this.saving.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
  }

  remove(m: Mentor): void {
    if (!confirm(`Obrisati mentora ${m.ime} ${m.prezime}? Ovo briše i sve njegove projekte.`)) return;
    this.mentorService.delete(m.id).subscribe({
      next: () => {
        this.toast.show('Mentor je obrisan.');
        this.load();
      },
      error: err => this.toast.show(extractErrorMessage(err), 'error')
    });
  }
}
