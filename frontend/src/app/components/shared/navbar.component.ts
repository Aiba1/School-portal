import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule
  ],
  template: `
    <nav class="navbar">
      <div class="nav-left">
        <a routerLink="/home" class="logo">
          <mat-icon>school</mat-icon>
          <span>School Portal</span>
        </a>
        <div class="nav-links">
          <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            {{ 'nav.home' | translate }}
          </a>
          <a routerLink="/dashboard" routerLinkActive="active">
            {{ 'nav.dashboard' | translate }}
          </a>
        </div>
      </div>
      <div class="nav-right">
        <select class="lang-select" [ngModel]="languageService.getCurrentLang()" (ngModelChange)="languageService.setLanguage($event)">
          @for (lang of languageService.getAvailableLanguages(); track lang.code) {
            <option [value]="lang.code">{{ lang.label }}</option>
          }
        </select>
        <div class="user-info">
          <span class="user-name">{{ authService.currentUser()?.full_name }}</span>
          <span class="user-role" [ngClass]="'role-' + authService.currentUser()?.role?.toLowerCase()">
            {{ 'roles.' + authService.currentUser()?.role?.toLowerCase() | translate }}
          </span>
        </div>
        <button mat-icon-button (click)="logout()" class="logout-btn" [title]="'auth.signOut' | translate">
          <mat-icon>logout</mat-icon>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 24px;
      height: 64px;
      background: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 32px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: #1a1a2e;
      font-weight: 600;
      font-size: 18px;

      mat-icon {
        color: #1a1a2e;
      }
    }

    .nav-links {
      display: flex;
      gap: 8px;

      a {
        padding: 8px 16px;
        text-decoration: none;
        color: #666;
        border-radius: 8px;
        font-weight: 500;
        transition: all 0.2s;

        &:hover {
          background: #f5f7fb;
          color: #1a1a2e;
        }

        &.active {
          background: #1a1a2e;
          color: white;
        }
      }
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .lang-select {
      padding: 6px 12px;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      background: white;

      &:focus {
        outline: none;
        border-color: #1a1a2e;
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-name {
      font-weight: 500;
      color: #1a1a2e;
    }

    .user-role {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;

      &.role-admin {
        background: #e3f2fd;
        color: #1976d2;
      }

      &.role-teacher {
        background: #e8f5e9;
        color: #388e3c;
      }

      &.role-student {
        background: #fff3e0;
        color: #f57c00;
      }
    }

    .logout-btn {
      color: #666;

      &:hover {
        color: #dc3545;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  languageService = inject(LanguageService);

  logout() {
    this.authService.logout();
  }
}