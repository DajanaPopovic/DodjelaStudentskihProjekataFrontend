import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { StudentService } from '../../core/services/student.service';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../core/services/toast.service';
import { extractErrorMessage } from '../../core/helpers/error.helper';
import { Student } from '../../core/models/student.model';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-students-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h2>Studenti</h2>
        <p class="sub">Praktikanti i njihova trenutna dodjela projektu.</p>
      </div>
      <button class="btn btn-primary" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'Zatvori' : '+ Novi student' }}
      </button>
    </header>

    @if (showForm()) {
      <form class="card form-card" [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="field">
            <label>Ime</label>
            <input formControlName="ime" placeholder="npr. Marko" />
            @if (form.controls.ime.touched && form.controls.ime.invalid) {
              <span class="error">Ime je obavezno.</span>
            }
          </div>
          <div class="field">
            <label>Prezime</label>
            <input formControlName="prezime" placeholder="npr. Ković" />
            @if (form.controls.prezime.touched && form.controls.prezime.invalid) {
              <span class="error">Prezime je obavezno.</span>
            }
          </div>
          <div class="field">
            <label>Email</label>
            <input formControlName="email" placeholder="ime.prezime@student.ba" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="error">Unesi ispravan email.</span>
            }
          </div>
          <div class="field">
            <label>Broj indeksa</label>
            <input formControlName="indexBroj" placeholder="npr. 123/21" />
            @if (form.controls.indexBroj.touched && form.controls.indexBroj.invalid) {
              <span class="error">Broj indeksa je obavezan.</span>
            }
          </div>
          <div class="field">
            <label>Godina studija</label>
            <input type="number" min="1" max="6" formControlName="godina" />
            @if (form.controls.godina.touched && form.controls.godina.invalid) {
              <span class="error">Unesi godinu između 1 i 6.</span>
            }
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Čuvanje…' : 'Sačuvaj studenta' }}
          </button>
        </div>
      </form>
    }

    <div class="card">
      @if (loading()) {
        <p class="empty">Učitavanje…</p>
      } @else if (students().length === 0) {
        <p class="empty">Još nema studenata. Dodaj prvog iznad.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Indeks</th>
              <th>Godina</th>
              <th>Projekat</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (s of students(); track s.id) {
              <tr>
                <td>
                  <div class="s-name">{{ s.ime }} {{ s.prezime }}</div>
                  <div class="s-email mono">{{ s.email }}</div>
                </td>
                <td class="mono">{{ s.indexBroj }}</td>
                <td>{{ s.godina }}</td>
                <td>
                  @if (s.projectId) {
                    <span class="pill pill-open">{{ s.projectNaziv }}</span>
                  } @else {
                    <span class="unassigned">nije dodijeljen</span>
                  }
                </td>
                <td class="actions">
                  @if (assigningId() === s.id) {
                    <select #sel (change)="confirmAssign(s, sel.value)" class="assign-select">
                      <option value="">Odaberi projekat…</option>
                      @for (p of projects(); track p.id) {
                        <option [value]="p.id">{{ p.naziv }} ({{ p.brojPrijavljenih }}/{{ p.maxStudenata }})</option>
                      }
                    </select>
                    <button class="btn btn-ghost" (click)="assigningId.set(null)">Otkaži</button>
                  } @else {
                    @if (s.projectId) {
                      <button class="btn btn-ghost" (click)="unassign(s)">Ukloni s projekta</button>
                    } @else {
                      <button class="btn btn-ghost" (click)="startAssign(s)">Dodijeli projekat</button>
                    }
                    <button class="btn btn-ghost" (click)="remove(s)">Obriši</button>
                  }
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
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 4px; }
    .empty { padding: 32px; text-align: center; color: var(--ink-soft); font-size: 14px; }
    .s-name { font-weight: 600; }
    .s-email { font-size: 12.5px; color: var(--ink-soft); margin-top: 2px; }
    .unassigned { font-size: 13px; color: var(--ink-soft); font-style: italic; }
    .actions { text-align: right; display: flex; gap: 6px; justify-content: flex-end; align-items: center; }
    .assign-select { width: auto; max-width: 220px; }
    @media (max-width: 700px) {
      .form-grid { grid-template-columns: 1fr; }
      .actions { flex-wrap: wrap; }
    }
  `]
})
export class StudentsListComponent implements OnInit {
  private studentService = inject(StudentService);
  private projectService = inject(ProjectService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  students = signal<Student[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);
  assigningId = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    ime: ['', Validators.required],
    prezime: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    indexBroj: ['', Validators.required],
    godina: [1, [Validators.required, Validators.min(1), Validators.max(6)]]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.studentService.getAll().subscribe({
      next: data => { this.students.set(data); this.loading.set(false); },
      error: err => {
        this.loading.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
    this.projectService.getAll().subscribe(data => this.projects.set(data));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.studentService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset({ godina: 1, ime: '', prezime: '', email: '', indexBroj: '' });
        this.showForm.set(false);
        this.toast.show('Student je dodan.');
        this.load();
      },
      error: err => {
        this.saving.set(false);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
  }

  remove(s: Student): void {
    if (!confirm(`Obrisati studenta ${s.ime} ${s.prezime}?`)) return;
    this.studentService.delete(s.id).subscribe({
      next: () => {
        this.toast.show('Student je obrisan.');
        this.load();
      },
      error: err => this.toast.show(extractErrorMessage(err), 'error')
    });
  }

  startAssign(s: Student): void {
    this.assigningId.set(s.id);
  }

  confirmAssign(s: Student, projectIdRaw: string): void {
    if (!projectIdRaw) return;
    const projectId = Number(projectIdRaw);
    this.studentService.assign({ studentId: s.id, projectId }).subscribe({
      next: () => {
        this.assigningId.set(null);
        this.toast.show('Student je dodijeljen projektu.');
        this.load();
      },
      error: err => {
        this.assigningId.set(null);
        this.toast.show(extractErrorMessage(err), 'error');
      }
    });
  }

  unassign(s: Student): void {
    this.studentService.unassign(s.id).subscribe({
      next: () => {
        this.toast.show('Student je uklonjen s projekta.');
        this.load();
      },
      error: err => this.toast.show(extractErrorMessage(err), 'error')
    });
  }
}
