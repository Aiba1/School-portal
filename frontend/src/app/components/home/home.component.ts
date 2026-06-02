import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NavbarComponent } from '../shared/navbar.component';
import { NewsService, SessionsService } from '../../services';
import { NewsPost, ClassSession } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    NavbarComponent
  ],
  template: `
    <app-navbar></app-navbar>
    
    <div class="home-container">
      <div class="content-grid">
        <!-- News Section -->
        <div class="news-section">
          <div class="section-header">
            <mat-icon>article</mat-icon>
            <h2>Latest News & Updates</h2>
          </div>
          
          @if (loadingNews()) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else if (news().length === 0) {
            <div class="empty-state">
              <mat-icon>inbox</mat-icon>
              <p>No news posts yet</p>
            </div>
          } @else {
            @for (post of news(); track post.id) {
              <div class="news-card">
                <div class="news-header">
                  <h3>{{ post.title }}</h3>
                </div>
                <div class="news-meta">
                  <span><mat-icon>person</mat-icon> {{ post.author_info?.full_name }}</span>
                  <span><mat-icon>schedule</mat-icon> {{ post.created_at | date:'mediumDate' }}</span>
                </div>
                <p class="news-content">{{ post.content }}</p>
              </div>
            }
          }
        </div>

        <!-- Schedules Section -->
        <div class="schedules-section">
          <div class="section-header">
            <mat-icon>calendar_today</mat-icon>
            <h2>All Schedules</h2>
          </div>
          
          @if (loadingSessions()) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else if (sessions().length === 0) {
            <div class="empty-state">
              <mat-icon>event_busy</mat-icon>
              <p>No schedules available</p>
            </div>
          } @else {
            @for (session of sessions(); track session.id) {
              <div class="schedule-card">
                <div class="schedule-header">
                  <h3>{{ session.class_name }}</h3>
                  <span class="badge" [ngClass]="session.session_type === 'LECTURE' ? 'badge-lecture' : 'badge-practice'">
                    {{ session.type_display }}
                  </span>
                </div>
                <p class="schedule-subject">{{ session.subject_info?.name }}</p>
                <div class="schedule-teacher">
                  <span class="badge badge-teacher">
                    <mat-icon>person</mat-icon>
                    {{ session.teacher_info?.full_name }}
                  </span>
                </div>
                <div class="schedule-info">
                  <div class="info-item">
                    <mat-icon>event</mat-icon>
                    <span>{{ session.day_display }}</span>
                  </div>
                  <div class="info-item">
                    <mat-icon>schedule</mat-icon>
                    <span>{{ session.start_time | slice:0:5 }} - {{ session.end_time | slice:0:5 }}</span>
                  </div>
                  <div class="info-item">
                    <mat-icon>room</mat-icon>
                    <span>{{ session.room }}</span>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;

      mat-icon {
        color: #1a1a2e;
        font-size: 28px;
        width: 28px;
        height: 28px;
      }

      h2 {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0;
      }
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 40px;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: #999;

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 12px;
      }
    }

    .news-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

      .news-header {
        margin-bottom: 8px;

        h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #1a1a2e;
        }
      }

      .news-meta {
        display: flex;
        gap: 16px;
        font-size: 13px;
        color: #666;
        margin-bottom: 12px;

        span {
          display: flex;
          align-items: center;
          gap: 4px;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }
        }
      }

      .news-content {
        font-size: 14px;
        color: #333;
        line-height: 1.6;
        margin: 0;
      }
    }

    .schedule-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

      .schedule-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;

        h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #1a1a2e;
        }
      }

      .schedule-subject {
        color: #666;
        font-size: 14px;
        margin: 0 0 12px 0;
      }

      .schedule-teacher {
        margin-bottom: 12px;

        .badge-teacher {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 12px;
          background: #e8f5e9;
          color: #388e3c;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;

          mat-icon {
            font-size: 14px;
            width: 14px;
            height: 14px;
          }
        }
      }

      .schedule-info {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;

        .info-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #666;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
            color: #999;
          }
        }
      }
    }

    .badge-lecture {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
    }

    .badge-practice {
      background: #f3e5f5;
      color: #7b1fa2;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
    }

    @media (max-width: 968px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 600px) {
      .home-container {
        padding: 16px;
      }

      .schedule-info {
        flex-direction: column;
        gap: 8px !important;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  private newsService = inject(NewsService);
  private sessionsService = inject(SessionsService);

  news = signal<NewsPost[]>([]);
  sessions = signal<ClassSession[]>([]);
  loadingNews = signal(true);
  loadingSessions = signal(true);

  ngOnInit() {
    this.loadNews();
    this.loadSessions();
  }

  private loadNews() {
    this.newsService.getNews().subscribe({
      next: (data) => {
        this.news.set(data);
        this.loadingNews.set(false);
      },
      error: () => {
        this.loadingNews.set(false);
      }
    });
  }

  private loadSessions() {
    this.sessionsService.getSessions().subscribe({
      next: (data) => {
        this.sessions.set(data);
        this.loadingSessions.set(false);
      },
      error: () => {
        this.loadingSessions.set(false);
      }
    });
  }
}
