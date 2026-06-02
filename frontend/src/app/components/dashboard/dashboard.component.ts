import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../shared/navbar.component';
import { AuthService, UsersService, SessionsService, NewsService } from '../../services';
import { User, ClassSession, NewsPost, Subject } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    NavbarComponent
  ],
  template: `
    <app-navbar></app-navbar>
    
    <div class="dashboard-container">
      @if (authService.isAdmin()) {
        <!-- Admin Dashboard -->
        <div class="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage users, schedules, and news posts</p>
        </div>

        <mat-tab-group>
          <!-- Users Tab -->
          <mat-tab label="Users">
            <div class="tab-content">
              <!-- Add User Form -->
              <div class="form-card">
                <h3><mat-icon>person_add</mat-icon> Add New User</h3>
                <form (ngSubmit)="createUser()" class="user-form">
                  <div class="form-row">
                    <div class="form-group">
                      <label>Full Name</label>
                      <input type="text" [(ngModel)]="newUser.full_name" name="full_name" placeholder="Enter full name" required />
                    </div>
                    <div class="form-group">
                      <label>Email</label>
                      <input type="email" [(ngModel)]="newUser.email" name="email" placeholder="Enter email" required />
                    </div>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Password</label>
                      <input type="password" [(ngModel)]="newUser.password" name="password" placeholder="Enter password" required />
                    </div>
                    <div class="form-group">
                      <label>Role</label>
                      <select [(ngModel)]="newUser.role" name="role">
                        <option value="TEACHER">Teacher</option>
                        <option value="STUDENT">Student</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" class="btn-primary">
                    <mat-icon>add</mat-icon> Add User
                  </button>
                </form>
              </div>

              <!-- Users Lists -->
              <div class="users-grid">
                <!-- Teachers -->
                <div class="card">
                  <h3 class="section-title">
                    <mat-icon>school</mat-icon>
                    Teachers ({{ teachers().length }})
                  </h3>
                  @if (loadingUsers()) {
                    <mat-spinner diameter="30"></mat-spinner>
                  } @else {
                    @for (teacher of teachers(); track teacher.id) {
                      <div class="list-item">
                        <div class="user-info">
                          <span class="user-name">{{ teacher.full_name }}</span>
                          <span class="user-email">{{ teacher.email }}</span>
                        </div>
                        <button class="btn-danger" mat-icon-button (click)="deleteUser(teacher.id)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    } @empty {
                      <p class="empty-text">No teachers found</p>
                    }
                  }
                </div>

                <!-- Students -->
                <div class="card">
                  <h3 class="section-title">
                    <mat-icon>people</mat-icon>
                    Students ({{ students().length }})
                  </h3>
                  @if (loadingUsers()) {
                    <mat-spinner diameter="30"></mat-spinner>
                  } @else {
                    @for (student of students(); track student.id) {
                      <div class="list-item">
                        <div class="user-info">
                          <span class="user-name">{{ student.full_name }}</span>
                          <span class="user-email">{{ student.email }}</span>
                        </div>
                        <button class="btn-danger" mat-icon-button (click)="deleteUser(student.id)">
                          <mat-icon>delete</mat-icon>
                        </button>
                      </div>
                    } @empty {
                      <p class="empty-text">No students found</p>
                    }
                  }
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Schedules Tab -->
          <mat-tab label="Schedules">
            <div class="tab-content">
              <!-- Add Schedule Form -->
              <div class="form-card">
                <h3><mat-icon>event</mat-icon> Add New Class Schedule</h3>
                <form (ngSubmit)="createSession()" class="schedule-form">
                  <div class="form-row">
                    <div class="form-group">
                      <label>Class Name</label>
                      <input type="text" [(ngModel)]="newSession.class_name" name="class_name" placeholder="e.g., Advanced Mathematics" required />
                    </div>
                    <div class="form-group">
                      <label>Subject</label>
                      <select [(ngModel)]="newSession.subject" name="subject" required>
                        @for (subject of subjects(); track subject.id) {
                          <option [value]="subject.id">{{ subject.name }}</option>
                        }
                      </select>
                    </div>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Teacher</label>
                      <select [(ngModel)]="newSession.teacher" name="teacher" required>
                        @for (teacher of teachers(); track teacher.id) {
                          <option [value]="teacher.id">{{ teacher.full_name }}</option>
                        }
                      </select>
                    </div>
                    <div class="form-group">
                      <label>Day of Week</label>
                      <select [(ngModel)]="newSession.day_of_week" name="day_of_week" required>
                        <option value="MON">Monday</option>
                        <option value="TUE">Tuesday</option>
                        <option value="WED">Wednesday</option>
                        <option value="THU">Thursday</option>
                        <option value="FRI">Friday</option>
                        <option value="SAT">Saturday</option>
                        <option value="SUN">Sunday</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Start Time</label>
                      <input type="time" [(ngModel)]="newSession.start_time" name="start_time" required />
                    </div>
                    <div class="form-group">
                      <label>End Time</label>
                      <input type="time" [(ngModel)]="newSession.end_time" name="end_time" required />
                    </div>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Room</label>
                      <input type="text" [(ngModel)]="newSession.room" name="room" placeholder="e.g., Room 101" required />
                    </div>
                    <div class="form-group">
                      <label>Session Type</label>
                      <select [(ngModel)]="newSession.session_type" name="session_type" required>
                        <option value="LECTURE">Lecture</option>
                        <option value="PRACTICE">Practice</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-group">
                    <label>Assign Students</label>
                    <div class="checkbox-grid">
                      @for (student of students(); track student.id) {
                        <label class="checkbox-label">
                          <input 
                            type="checkbox" 
                            [checked]="selectedStudents.has(student.id)"
                            (change)="toggleStudent(student.id)"
                          />
                          {{ student.full_name }}
                        </label>
                      }
                    </div>
                  </div>
                  <button type="submit" class="btn-primary">
                    <mat-icon>add</mat-icon> Add Schedule
                  </button>
                </form>
              </div>

              <!-- Schedules List -->
              <div class="card">
                <h3 class="section-title">
                  <mat-icon>calendar_today</mat-icon>
                  All Schedules ({{ sessions().length }})
                </h3>
                @if (loadingSessions()) {
                  <mat-spinner diameter="30"></mat-spinner>
                } @else {
                  @for (session of sessions(); track session.id) {
                    <div class="schedule-item">
                      <div class="schedule-details">
                        <div class="schedule-main">
                          <h4>{{ session.class_name }}</h4>
                          <span class="badge" [ngClass]="session.session_type === 'LECTURE' ? 'badge-lecture' : 'badge-practice'">
                            {{ session.type_display }}
                          </span>
                        </div>
                        <p class="schedule-meta">
                          {{ session.subject_info?.name }} • {{ session.teacher_info?.full_name }} • 
                          {{ session.day_display }} {{ session.start_time | slice:0:5 }}-{{ session.end_time | slice:0:5 }} • 
                          {{ session.room }}
                        </p>
                        <p class="schedule-students">
                          <mat-icon>people</mat-icon>
                          {{ session.students_info?.length || 0 }} students enrolled
                        </p>
                      </div>
                      <button class="btn-danger" mat-icon-button (click)="deleteSession(session.id)">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>
                  } @empty {
                    <p class="empty-text">No schedules found</p>
                  }
                }
              </div>
            </div>
          </mat-tab>

          <!-- News Tab -->
          <mat-tab label="News">
            <div class="tab-content">
              <!-- Add News Form -->
              <div class="form-card">
                <h3><mat-icon>article</mat-icon> Add News Post</h3>
                <form (ngSubmit)="createNews()" class="news-form">
                  <div class="form-group">
                    <label>Title</label>
                    <input type="text" [(ngModel)]="newNews.title" name="title" placeholder="Enter news title" required />
                  </div>
                  <div class="form-group">
                    <label>Content</label>
                    <textarea [(ngModel)]="newNews.content" name="content" rows="4" placeholder="Enter news content" required></textarea>
                  </div>
                  <button type="submit" class="btn-primary">
                    <mat-icon>add</mat-icon> Add News Post
                  </button>
                </form>
              </div>

              <!-- News List -->
              <div class="card">
                <h3 class="section-title">
                  <mat-icon>feed</mat-icon>
                  All News Posts ({{ news().length }})
                </h3>
                @if (loadingNews()) {
                  <mat-spinner diameter="30"></mat-spinner>
                } @else {
                  @for (post of news(); track post.id) {
                    <div class="news-item">
                      <div class="news-details">
                        <h4>{{ post.title }}</h4>
                        <p class="news-meta">
                          <mat-icon>person</mat-icon> {{ post.author_info?.full_name }} • 
                          <mat-icon>schedule</mat-icon> {{ post.created_at | date:'medium' }}
                        </p>
                        <p class="news-content">{{ post.content | slice:0:150 }}{{ post.content.length > 150 ? '...' : '' }}</p>
                      </div>
                      <button class="btn-danger" mat-icon-button (click)="deleteNews(post.id)">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>
                  } @empty {
                    <p class="empty-text">No news posts found</p>
                  }
                }
              </div>
            </div>
          </mat-tab>

          <!-- Cloud Tab (Placeholder) -->
          <mat-tab label="Cloud">
            <div class="tab-content">
              <div class="card coming-soon">
                <mat-icon>cloud</mat-icon>
                <h3>Cloud Storage</h3>
                <p>Coming soon! File upload and storage features will be available here.</p>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      } @else if (authService.isTeacher()) {
        <!-- Teacher Dashboard -->
        <div class="dashboard-header">
          <h1>Teacher Dashboard</h1>
          <p>View and manage your class schedules</p>
        </div>

        <div class="card">
          <h3 class="section-title">
            <mat-icon>calendar_today</mat-icon>
            My Schedules
          </h3>
          @if (loadingSessions()) {
            <mat-spinner diameter="30"></mat-spinner>
          } @else {
            @for (session of sessions(); track session.id) {
              <div class="schedule-card">
                <div class="schedule-header">
                  <h3>{{ session.class_name }}</h3>
                  @if (editingSessionId() === session.id) {
                    <!-- Edit Mode -->
                    <div class="edit-form-block">
                      <div class="edit-row">
                        <div class="edit-field">
                          <label>Day</label>
                          <select [(ngModel)]="editDayOfWeek">
                            <option value="MON">Monday</option>
                            <option value="TUE">Tuesday</option>
                            <option value="WED">Wednesday</option>
                            <option value="THU">Thursday</option>
                            <option value="FRI">Friday</option>
                            <option value="SAT">Saturday</option>
                            <option value="SUN">Sunday</option>
                          </select>
                        </div>
                        <div class="edit-field">
                          <label>Start</label>
                          <input type="time" [(ngModel)]="editStartTime" />
                        </div>
                        <div class="edit-field">
                          <label>End</label>
                          <input type="time" [(ngModel)]="editEndTime" />
                        </div>
                        <div class="edit-field">
                          <label>Type</label>
                          <select [(ngModel)]="editSessionType">
                            <option value="LECTURE">Lecture</option>
                            <option value="PRACTICE">Practice</option>
                          </select>
                        </div>
                      </div>
                      <div class="edit-actions">
                        <button class="btn-save" (click)="saveSessionType(session.id)" [disabled]="savingSession()">
                          @if (savingSession()) {
                            <mat-spinner diameter="16"></mat-spinner>
                          } @else {
                            <mat-icon>check</mat-icon>
                          }
                          Save
                        </button>
                        <button class="btn-cancel" (click)="cancelEdit()">
                          <mat-icon>close</mat-icon>
                          Cancel
                        </button>
                      </div>
                    </div>
                  } @else {
                    <!-- View Mode -->
                    <div class="view-mode">
                      <span class="badge" [ngClass]="session.session_type === 'LECTURE' ? 'badge-lecture' : 'badge-practice'">
                        {{ session.type_display }}
                      </span>
                      <button class="btn-edit" (click)="startEdit(session)">
                        <mat-icon>edit</mat-icon>
                        Edit
                      </button>
                    </div>
                  }
                </div>
                <p class="schedule-subject">{{ session.subject_info?.name }}</p>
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
                  <div class="info-item">
                    <mat-icon>people</mat-icon>
                    <span>{{ session.students_info?.length || 0 }} students</span>
                  </div>
                </div>
              </div>
            } @empty {
              <p class="empty-text">No schedules assigned to you</p>
            }
          }
        </div>
      } @else {
        <!-- Student Dashboard -->
        <div class="dashboard-header">
          <h1>Student Dashboard</h1>
          <p>View your enrolled class schedules</p>
        </div>

        <div class="filter-section">
          <label>Filter by Day:</label>
          <select [(ngModel)]="selectedDay" (ngModelChange)="filterByDay()">
            <option value="">All Days</option>
            <option value="MON">Monday</option>
            <option value="TUE">Tuesday</option>
            <option value="WED">Wednesday</option>
            <option value="THU">Thursday</option>
            <option value="FRI">Friday</option>
            <option value="SAT">Saturday</option>
            <option value="SUN">Sunday</option>
          </select>
        </div>

        <div class="card">
          <h3 class="section-title">
            <mat-icon>calendar_today</mat-icon>
            My Schedule
          </h3>
          @if (loadingSessions()) {
            <mat-spinner diameter="30"></mat-spinner>
          } @else {
            @for (session of filteredSessions(); track session.id) {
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
            } @empty {
              <p class="empty-text">No schedules found{{ selectedDay ? ' for selected day' : '' }}</p>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      margin-bottom: 24px;

      h1 {
        font-size: 28px;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0 0 8px 0;
      }

      p {
        color: #666;
        margin: 0;
      }
    }

    .tab-content {
      padding: 24px 0;
    }

    .form-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

      h3 {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 18px;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0 0 20px 0;
      }
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      margin-bottom: 16px;

      label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: #333;
        font-size: 14px;
      }

      input, select, textarea {
        width: 100%;
        padding: 12px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-size: 14px;
        box-sizing: border-box;
        transition: border-color 0.2s;

        &:focus {
          outline: none;
          border-color: #1a1a2e;
        }
      }

      textarea {
        resize: vertical;
        min-height: 100px;
      }
    }

    .checkbox-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 8px;
      padding: 12px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      max-height: 200px;
      overflow-y: auto;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      cursor: pointer;

      input {
        width: auto;
        cursor: pointer;
      }
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 20px 0;
    }

    .users-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .list-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .user-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .user-name {
        font-weight: 500;
        color: #333;
      }

      .user-email {
        font-size: 13px;
        color: #666;
      }
    }

    .schedule-item, .news-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 16px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .schedule-details, .news-details {
        flex: 1;
      }

      .schedule-main {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;

        h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
      }

      .schedule-meta, .news-meta {
        font-size: 13px;
        color: #666;
        margin: 0 0 8px 0;

        mat-icon {
          font-size: 14px;
          width: 14px;
          height: 14px;
          vertical-align: middle;
        }
      }

      .schedule-students {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 13px;
        color: #666;
        margin: 0;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }
      }

      h4 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
      }

      .news-content {
        font-size: 14px;
        color: #333;
        margin: 0;
        line-height: 1.5;
      }
    }

    .schedule-card {
      background: #f8f9fc;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;

      .schedule-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #1a1a2e;
        }

        .type-select {
          padding: 6px 12px;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          font-size: 13px;
          cursor: pointer;

          &:focus {
            outline: none;
            border-color: #1a1a2e;
          }
        }

        .view-mode {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-edit {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          background: transparent;
          border: 1px solid #1a1a2e;
          border-radius: 6px;
          font-size: 13px;
          color: #1a1a2e;
          cursor: pointer;
          transition: all 0.2s;

          mat-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
          }

          &:hover {
            background: #1a1a2e;
            color: white;
          }
        }

        .edit-form-inline {
          display: flex;
          align-items: center;
          gap: 8px;

          .btn-save {
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 6px 12px;
            background: #1a1a2e;
            border: none;
            border-radius: 6px;
            font-size: 13px;
            color: white;
            cursor: pointer;
            transition: all 0.2s;

            mat-icon {
              font-size: 16px;
              width: 16px;
              height: 16px;
            }

            &:hover:not(:disabled) {
              background: #2d2d4a;
            }

            &:disabled {
              opacity: 0.7;
              cursor: not-allowed;
            }
          }

          .btn-cancel {
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 6px 12px;
            background: transparent;
            border: 1px solid #dc3545;
            border-radius: 6px;
            font-size: 13px;
            color: #dc3545;
            cursor: pointer;
            transition: all 0.2s;

            mat-icon {
              font-size: 16px;
              width: 16px;
              height: 16px;
            }

            &:hover {
              background: #dc3545;
              color: white;
            }
          }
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

    .filter-section {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      
      label {
        font-weight: 500;
        color: #333;
      }

      select {
        padding: 10px 16px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-size: 14px;
        cursor: pointer;

        &:focus {
          outline: none;
          border-color: #1a1a2e;
        }
      }
    }

    .empty-text {
      color: #999;
      text-align: center;
      padding: 20px;
    }

    .coming-soon {
      text-align: center;
      padding: 60px 40px;

      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #ccc;
        margin-bottom: 16px;
      }

      h3 {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0 0 8px 0;
      }

      p {
        color: #666;
        margin: 0;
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

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 16px;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .users-grid {
        grid-template-columns: 1fr;
      }

      .schedule-info {
        flex-direction: column;
        gap: 8px !important;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  private usersService = inject(UsersService);
  private sessionsService = inject(SessionsService);
  private newsService = inject(NewsService);
  private snackBar = inject(MatSnackBar);

  // Data signals
  teachers = signal<User[]>([]);
  students = signal<User[]>([]);
  sessions = signal<ClassSession[]>([]);
  subjects = signal<Subject[]>([]);
  news = signal<NewsPost[]>([]);
  
  // Loading states
  loadingUsers = signal(true);
  loadingSessions = signal(true);
  loadingNews = signal(true);

  // Form data
  newUser = { full_name: '', email: '', password: '', role: 'STUDENT' as const };
  newSession = {
    class_name: '',
    subject: null as number | null,
    teacher: null as number | null,
    day_of_week: 'MON',
    start_time: '09:00',
    end_time: '10:00',
    room: '',
    session_type: 'LECTURE' as const
  };
  newNews = { title: '', content: '' };
  selectedStudents = new Set<number>();
  selectedDay = '';

  // Teacher edit session
  editingSessionId = signal<number | null>(null);
  savingSession = signal(false);
  editSessionType: 'LECTURE' | 'PRACTICE' = 'LECTURE';
  editStartTime = '';
  editEndTime = '';
  editDayOfWeek = 'MON';

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    // Load users
    this.usersService.getTeachers().subscribe({
      next: (data) => this.teachers.set(data),
      error: () => {}
    });

    this.usersService.getStudents().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loadingUsers.set(false);
      },
      error: () => this.loadingUsers.set(false)
    });

    // Load sessions
    this.sessionsService.getSessions().subscribe({
      next: (data) => {
        this.sessions.set(data);
        this.loadingSessions.set(false);
      },
      error: () => this.loadingSessions.set(false)
    });

    // Load subjects
    this.sessionsService.getSubjects().subscribe({
      next: (data) => this.subjects.set(data),
      error: () => {}
    });

    // Load news
    this.newsService.getNews().subscribe({
      next: (data) => {
        this.news.set(data);
        this.loadingNews.set(false);
      },
      error: () => this.loadingNews.set(false)
    });
  }

  // User management
  createUser() {
    if (!this.newUser.full_name || !this.newUser.email || !this.newUser.password) {
      this.showError('Please fill in all fields');
      return;
    }

    this.usersService.createUser(this.newUser).subscribe({
      next: () => {
        this.showSuccess('User created successfully');
        this.newUser = { full_name: '', email: '', password: '', role: 'STUDENT' };
        this.loadData();
      },
      error: (err) => this.showError(err.error?.email?.[0] || 'Failed to create user')
    });
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.usersService.deleteUser(id).subscribe({
        next: () => {
          this.showSuccess('User deleted successfully');
          this.loadData();
        },
        error: () => this.showError('Failed to delete user')
      });
    }
  }

  // Session management
  toggleStudent(studentId: number) {
    if (this.selectedStudents.has(studentId)) {
      this.selectedStudents.delete(studentId);
    } else {
      this.selectedStudents.add(studentId);
    }
  }

  createSession() {
    if (!this.newSession.class_name || !this.newSession.subject || !this.newSession.teacher || !this.newSession.room) {
      this.showError('Please fill in all required fields');
      return;
    }

    const sessionData = {
      ...this.newSession,
      subject: this.newSession.subject!,
      teacher: this.newSession.teacher!,
      students: Array.from(this.selectedStudents)
    };

    this.sessionsService.createSession(sessionData).subscribe({
      next: () => {
        this.showSuccess('Schedule created successfully');
        this.newSession = {
          class_name: '',
          subject: null,
          teacher: null,
          day_of_week: 'MON',
          start_time: '09:00',
          end_time: '10:00',
          room: '',
          session_type: 'LECTURE'
        };
        this.selectedStudents.clear();
        this.loadData();
      },
      error: (err) => this.showError(err.error?.detail || 'Failed to create schedule')
    });
  }

  deleteSession(id: number) {
    if (confirm('Are you sure you want to delete this schedule?')) {
      this.sessionsService.deleteSession(id).subscribe({
        next: () => {
          this.showSuccess('Schedule deleted successfully');
          this.loadData();
        },
        error: () => this.showError('Failed to delete schedule')
      });
    }
  }

  // Teacher edit session methods
  // Teacher edit session methods
  startEdit(session: ClassSession) {
    this.editingSessionId.set(session.id);
    this.editSessionType = session.session_type as 'LECTURE' | 'PRACTICE';
    this.editStartTime = session.start_time.slice(0, 5);
    this.editEndTime = session.end_time.slice(0, 5);
    this.editDayOfWeek = session.day_of_week;
  }

  cancelEdit() {
    this.editingSessionId.set(null);
    this.editSessionType = 'LECTURE';
    this.editStartTime = '';
    this.editEndTime = '';
    this.editDayOfWeek = 'MON';
  }

  saveSessionType(sessionId: number) {
    this.savingSession.set(true);
    this.sessionsService.updateSession(sessionId, { 
      session_type: this.editSessionType,
      start_time: this.editStartTime,
      end_time: this.editEndTime,
      day_of_week: this.editDayOfWeek
    }).subscribe({
      next: () => {
        this.showSuccess('Session updated successfully');
        this.editingSessionId.set(null);
        this.savingSession.set(false);
        this.loadData();
      },
      error: () => {
        this.showError('Failed to update session');
        this.savingSession.set(false);
      }
    });
  }

  // News management
  createNews() {
    if (!this.newNews.title || !this.newNews.content) {
      this.showError('Please fill in all fields');
      return;
    }

    this.newsService.createNews(this.newNews).subscribe({
      next: () => {
        this.showSuccess('News post created successfully');
        this.newNews = { title: '', content: '' };
        this.loadData();
      },
      error: () => this.showError('Failed to create news post')
    });
  }

  deleteNews(id: number) {
    if (confirm('Are you sure you want to delete this news post?')) {
      this.newsService.deleteNews(id).subscribe({
        next: () => {
          this.showSuccess('News post deleted successfully');
          this.loadData();
        },
        error: () => this.showError('Failed to delete news post')
      });
    }
  }

  // Student filter
  filterByDay() {
    // Filtering is done in the getter
  }

  filteredSessions() {
    if (!this.selectedDay) {
      return this.sessions();
    }
    return this.sessions().filter(s => s.day_of_week === this.selectedDay);
  }

  // Helpers
  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      panelClass: ['error-snackbar']
    });
  }
}
