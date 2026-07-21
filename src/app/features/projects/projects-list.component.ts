import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { MentorService } from '../../core/services/mentor.service';
import { ToastService } from '../../core/services/toast.service';
import { extractErrorMessage } from '../../core/helpers/error.helper';
import { Project } from '../../core/models/project.model';
import { Mentor } from '../../core/models/mentor.model';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h2>Projekti</h2>
        <p class="sub">Projekti otvoreni za dodjelu studentima.</p>
      </div>
      <button class="btn btn-primary" (click)="toggleForm()">
        {{ showForm() ? 'Zatvori' : '+ Novi projekat' }}
      </button>
    </header>

    @if (showForm()) {
      @if (mentors().length === 0) {
        <div class="card notice">
          Prvo dodaj bar jednog mentora na stranici <strong>Mentori</strong> — svaki projekat mora imati mentora.
        </div>
      } @else {
        <form class="card form-card" [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Naziv projekta</label>
            <input formControlName="naziv" placeholder="npr. Interni sistem za praksu" />
            @if (form.controls.naziv.touched && form.controls.naziv.invalid) {
              <span class="error">Naziv je obavezan.</span>
            }
          </div>
          <div class="field">
            <label>Opis</label>
            <textarea formControlName="opis" rows="3" placeholder="Kratak opis zadatka i tehnologija."></textarea>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Maksimalan broj studenata</label>
              <input type="number" min="1" formControlName="maxStudenata" />
              @if (form.controls.maxStudenata.touched && form.controls.maxStudenata.invalid) {
                <span class="error">Unesi broj veći od 0.</span>
              }
            </div>
            <div class="field">
              <label>Mentor</label>
              <select formControlName="mentorId">
                <option [value]="null" disabled>Odaberi mentora</option>
                @for (m of mentors(); track m.id) {
                  <option [value]="m.id">{{ m.ime }} {{ m.prezime }}</option>
                }
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Čuvanje…' : 'Sačuvaj projekat' }}
            </button>
          </div>
        </form>
      }
    }

    <div class="card">
      @if (loading()) {
        <p class="empty">Učitavanje…</p>
      } @else if (projects().length === 0) {
        <p class="empty">Još nema projekata. Dodaj prvi iznad.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Naziv</th>
              <th>Mentor</th>
              <th>Popunjenost</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (p of projects(); track p.id) {
              <tr>
                <td>
                  <div class="proj-name">{{ p.naziv }}</div>
                  @if (p.opis) { <div class="proj-desc">{{ p.opis }}</div> }
                </td>
                <td>{{ p.mentorImePrezime || '—' }}</td>
                <td class="mono">{{ p.brojPrijavljenih }} / {{ p.maxStudenata }}</td>
                <td>
                  <span class="pill" [class]="statusClass(p.status)">{{ p.status }}</span>
                </td>
                <td class="actions">
                  <button class="btn btn-ghost" (click)="remove(p)">Obriši</button>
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
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 4px; }
    .empty { padding: 32px; text-align: center; color: var(--ink-soft); font-size: 14px; }
    .notice {
      padding: 16px 18px;
      margin-bottom: 20px;
      font-size: 14px;
      color: var(--ink-soft);
      background: var(--amber-soft);
      border-color: var(--amber);
    }
    .proj-name { font-weight: 600; }
    .proj-desc { font-size: 12.5px; color: var(--ink-soft); margin-top: 2px; max-width: 320px; }
    .actions { text-align: right; }
    @media (max-width: 700px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProjectsListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private mentorService = inject(MentorService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  projects = signal<Project[]>([]);
  mentors = signal<Mentor[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);

  form = this.fb.nonNullable.group({
    naziv: ['', Validators.required],
    opis: [''],
    maxStudenata: [1, [Validators.required, Validators.min(1)]],
    mentorId: [null as unknown as number, Validators.required]
  });

  ngOnInit(): void {
    this.load();
  }

  toggleForm(): void {
    if (!this.showForm() && this.mentors().length === 0) {
      this.mentorService.getAll().subscribe(data => this.mentors.set(data));
    }
    this.showForm.set(!this.showForm());
  }

  load(): void {
    this.loading.set(true);
    this.projectService.getAll().subscribe({
      next: data => { this.projects.set(data); this.loading.set(false); },
      error: err => {
        this.loading.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
    this.mentorService.getAll().subscribe(data => this.mentors.set(data));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.projectService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset({ maxStudenata: 1, mentorId: null as unknown as number, naziv: '', opis: '' });
        this.showForm.set(false);
        this.toast.show('Projekat je kreiran.');
        this.load();
      },
      error: err => {
        this.saving.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
  }

  remove(p: Project): void {
    if (!confirm(`Obrisati projekat "${p.naziv}"?`)) return;
    this.projectService.delete(p.id).subscribe({
      next: () => {
        this.toast.show('Projekat je obrisan.');
        this.load();
      },
      error: err => this.toast.show(extractErrorMessage(err), 'error')
    });
  }

  statusClass(status: string): string {
    if (status === 'Otvoren') return 'pill-open';
    if (status === 'Popunjen') return 'pill-full';
    return 'pill-closed';
  }
}
