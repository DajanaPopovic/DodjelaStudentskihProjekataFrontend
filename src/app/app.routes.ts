import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'projekti', pathMatch: 'full' },
  {
    path: 'projekti',
    loadComponent: () => import('./features/projects/projects-list.component').then(m => m.ProjectsListComponent)
  },
  {
    path: 'studenti',
    loadComponent: () => import('./features/students/students-list.component').then(m => m.StudentsListComponent)
  },
  {
    path: 'mentori',
    loadComponent: () => import('./features/mentors/mentors-list.component').then(m => m.MentorsListComponent)
  },
  { path: '**', redirectTo: 'projekti' }
];
