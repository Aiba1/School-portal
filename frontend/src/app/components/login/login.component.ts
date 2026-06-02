import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule
  ],
  template: `
    <div class="login-container">
      <div class="lang-switcher">
        <select [ngModel]="languageService.getCurrentLang()" (ngModelChange)="languageService.setLanguage($event)">
          @for (lang of languageService.getAvailableLanguages(); track lang.code) {
            <option [value]="lang.code">{{ lang.label }}</option>
          }
        </select>
      </div>

      <div class="login-card">
        <div class="login-header">
          <mat-icon class="logo-icon">school</mat-icon>
          <h1>{{ 'auth.welcomeTitle' | translate }}</h1>
          <p>{{ 'auth.welcomeSubtitle' | translate }}</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <label>{{ 'auth.email' | translate }}</label>
            <input 
              type="email" 
              [(ngModel)]="email" 
              name="email" 
              [placeholder]="'auth.emailPlaceholder' | translate"
              required 
            />
          </div>

          <div class="form-group">
            <label>{{ 'auth.password' | translate }}</label>
            <input 
              type="password" 
              [(ngModel)]="password" 
              name="password" 
              [placeholder]="'auth.passwordPlaceholder' | translate"
              required 
            />
          </div>

          @if (error()) {
            <div class="error-message">
              <mat-icon>error</mat-icon>
              {{ error() }}
            </div>
          }

          <button type="submit" class="btn-submit" [disabled]="loading()">
            @if (loading()) {
              <mat-spinner diameter="20"></mat-spinner>
            } @else {
              {{ 'auth.signIn' | translate }}
            }
          </button>
        </form>

        <div class="demo-accounts">
          <p class="demo-title">{{ 'auth.demoAccounts' | translate }}:</p>
          <div class="demo-list">
            <button class="demo-btn" (click)="fillDemo('admin@school.com', 'admin123')">
              <span class="demo-role admin">{{ 'roles.admin' | translate }}</span>
              <span class="demo-email">admin&#64;school.com</span>
            </button>
            <button class="demo-btn" (click)="fillDemo('john@school.com', 'teacher123')">
              <span class="demo-role teacher">{{ 'roles.teacher' | translate }}</span>
              <span class="demo-email">john&#64;school.com</span>
            </button>
            <button class="demo-btn" (click)="fillDemo('sarah@school.com', 'student123')">
              <span class="demo-role student">{{ 'roles.student' | translate }}</span>
              <span class="demo-email">sarah&#64;school.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7fb;
      padding: 20px;
      position: relative;
    }

    .lang-switcher {
      position: absolute;
      top: 20px;
      right: 20px;

      select {
        padding: 8px 16px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        background: white;

        &:focus {
          outline: none;
          border-color: #1a1a2e;
        }
      }
    }

    .login-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
    }

    .login-header {
      text-align: center;
      margin-bottom: 32px;

      .logo-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #1a1a2e;
        margin-bottom: 16px;
      }

      h1 {
        font-size: 24px;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0 0 8px 0;
      }

      p {
        color: #666;
        margin: 0;
      }
    }

    .form-group {
      margin-bottom: 20px;

      label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: #333;
      }

      input {
        width: 100%;
        padding: 12px 16px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-size: 14px;
        transition: border-color 0.2s;
        box-sizing: border-box;

        &:focus {
          outline: none;
          border-color: #1a1a2e;
        }

        &::placeholder {
          color: #999;
        }
      }
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      color: #dc2626;
      font-size: 14px;
      margin-bottom: 20px;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .btn-submit {
      width: 100%;
      padding: 14px;
      background: #1a1a2e;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover:not(:disabled) {
        background: #2d2d4a;
      }

      &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }
    }

    .demo-accounts {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e0e0e0;

      .demo-title {
        font-size: 13px;
        color: #666;
        margin: 0 0 12px 0;
        text-align: center;
      }

      .demo-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .demo-btn {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 16px;
        background: #f8f9fc;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #f0f2f5;
          border-color: #1a1a2e;
        }

        .demo-role {
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;

          &.admin {
            background: #e3f2fd;
            color: #1976d2;
          }

          &.teacher {
            background: #e8f5e9;
            color: #388e3c;
          }

          &.student {
            background: #fff3e0;
            color: #f57c00;
          }
        }

        .demo-email {
          font-size: 13px;
          color: #666;
        }
      }
    }
  `]
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);
  languageService = inject(LanguageService);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  fillDemo(email: string, password: string) {
    this.email = email;
    this.password = password;
  }

  onSubmit() {
    if (!this.email || !this.password) return;

    this.loading.set(true);
    this.error.set('');

this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.detail || 'Invalid email or password');
      }
    });
  }
}