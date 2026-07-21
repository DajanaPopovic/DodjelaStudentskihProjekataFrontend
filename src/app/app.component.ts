import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-mark">01</span>
          <div>
            <h1>Praksa</h1>
            <p>Raspodjela projekata</p>
          </div>
        </div>

        <nav>
          <a routerLink="/projekti" routerLinkActive="active" class="nav-item">
            <span class="idx">§1</span> Projekti
          </a>
          <a routerLink="/studenti" routerLinkActive="active" class="nav-item">
            <span class="idx">§2</span> Studenti
          </a>
          <a routerLink="/mentori" routerLinkActive="active" class="nav-item">
            <span class="idx">§3</span> Mentori
          </a>
        </nav>

        <div class="sidebar-footer">
          <p>Lanaco stručna praksa</p>
          <p class="year">2026</p>
        </div>
      </aside>

      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>

    @if (toast.message(); as msg) {
      <div class="toast" [class.error]="msg.type === 'error'">{{ msg.text }}</div>
    }
  `,
  styles: [`
    .shell {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: 100vh;
    }
    .sidebar {
      background: var(--ink);
      color: #f4f6f4;
      padding: 28px 20px;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin-bottom: 40px;
    }
    .brand-mark {
      font-family: var(--font-mono);
      font-size: 12px;
      background: rgba(244,246,244,.12);
      padding: 3px 7px;
      border-radius: 5px;
      margin-top: 3px;
    }
    .brand h1 {
      font-size: 18px;
      color: #fff;
      margin-bottom: 2px;
    }
    .brand p {
      font-size: 12.5px;
      color: rgba(244,246,244,.6);
      margin: 0;
    }
    nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: rgba(244,246,244,.75);
      font-size: 14px;
      font-weight: 500;
      padding: 10px 12px;
      border-radius: 8px;
      transition: background .15s ease, color .15s ease;
    }
    .idx {
      font-family: var(--font-mono);
      font-size: 12px;
      color: rgba(244,246,244,.4);
      width: 22px;
    }
    .nav-item:hover { background: rgba(244,246,244,.08); color: #fff; }
    .nav-item.active { background: var(--accent); color: #fff; }
    .nav-item.active .idx { color: rgba(255,255,255,.7); }

    .sidebar-footer {
      margin-top: auto;
      font-size: 12px;
      color: rgba(244,246,244,.4);
    }
    .sidebar-footer .year { font-family: var(--font-mono); margin-top: 2px; }

    .content {
      padding: 36px 44px;
      max-width: 1100px;
    }

    @media (max-width: 820px) {
      .shell { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; }
      .content { padding: 24px; }
    }
  `]
})
export class AppComponent {
  toast = inject(ToastService);
}
