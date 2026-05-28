import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';
import { ApplicationService } from '../../services/application.service';
import { InternshipService } from '../../services/internship.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { DashboardStats } from '../../models/shared.model';
import { Application } from '../../models/application.model';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatIconModule, MatButtonModule,
    MatProgressBarModule, MatChipsModule, MatDividerModule,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="dashboard">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div class="welcome-content">
          <div class="welcome-text">
            <h1>Welcome back, {{ auth.currentUser()?.name }}! 👋</h1>
            <p>Here's what's happening with your internship journey today.</p>
          </div>
          <div class="welcome-actions">
            <button mat-flat-button routerLink="/student/internships" id="browse-internships-btn" class="browse-btn">
              <mat-icon>search</mat-icon> Browse Internships
            </button>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <!-- Stats Cards -->
      <div class="stats-grid" *ngIf="!loading()">
        <mat-card class="stat-card stat-blue" routerLink="/student/applications">
          <mat-card-content>
            <div class="stat-icon"><mat-icon>assignment</mat-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats().totalApplications }}</div>
              <div class="stat-label">Total Applications</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-orange" routerLink="/student/applications">
          <mat-card-content>
            <div class="stat-icon"><mat-icon>pending_actions</mat-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats().pendingApplications }}</div>
              <div class="stat-label">Pending Review</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-green" routerLink="/student/applications">
          <mat-card-content>
            <div class="stat-icon"><mat-icon>check_circle</mat-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats().acceptedApplications }}</div>
              <div class="stat-label">Accepted</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-purple" routerLink="/student/internships">
          <mat-card-content>
            <div class="stat-icon"><mat-icon>work_outline</mat-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ stats().totalInternships }}</div>
              <div class="stat-label">Available Internships</div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Recent Applications -->
      <div class="section" *ngIf="!loading()">
        <div class="section-header">
          <h2><mat-icon>history</mat-icon> Recent Applications</h2>
          <a routerLink="/student/applications" mat-button color="primary" id="view-all-apps-link">View All</a>
        </div>

        <div *ngIf="recentApps().length === 0" class="empty-state">
          <mat-icon>inbox</mat-icon>
          <p>No applications yet. <a routerLink="/student/internships">Browse internships</a> to get started!</p>
        </div>

        <div class="apps-list">
          <mat-card class="app-card" *ngFor="let app of recentApps()">
            <mat-card-content>
              <div class="app-info">
                <div class="company-logo">
                  <mat-icon>business</mat-icon>
                </div>
                <div class="app-details">
                  <h3>{{ app.internship?.title || 'Internship' }}</h3>
                  <p class="company">Host Partner</p>
                  <p class="location"><mat-icon>location_on</mat-icon>Remote</p>
                </div>
              </div>
              <div class="app-status">
                <span class="status-badge" [ngClass]="'status-' + app.status">
                  {{ app.status | titlecase }}
                </span>
                <span class="app-date">Applied {{ app.appliedAt | date:'mediumDate' }}</span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1200px; margin: 0 auto; }

    .welcome-banner {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px; padding: 32px; margin-bottom: 28px;
      box-shadow: 0 8px 32px rgba(102,126,234,0.3);
    }
    .welcome-content { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .welcome-text h1 { font-size: 24px; font-weight: 700; color: white; margin: 0 0 8px; }
    .welcome-text p { color: rgba(255,255,255,0.8); margin: 0; font-size: 15px; }
    .browse-btn { background: rgba(255,255,255,0.2) !important; color: white !important; border-radius: 12px !important; padding: 8px 20px !important; font-weight: 600 !important; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.3) !important; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 28px; }

    .stat-card {
      border-radius: 16px !important;
      cursor: pointer;
      transition: all 0.2s !important;
      border: none !important;
      overflow: hidden;
    }
    .stat-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.15) !important; }
    .stat-card mat-card-content { display: flex; align-items: center; gap: 16px; padding: 24px !important; }
    .stat-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .stat-icon mat-icon { font-size: 26px; width: 26px; height: 26px; color: white; }
    .stat-value { font-size: 32px; font-weight: 700; line-height: 1; }
    .stat-label { font-size: 13px; color: #666; margin-top: 4px; }

    .stat-blue { background: linear-gradient(135deg, #667eea11, #764ba211) !important; }
    .stat-blue .stat-icon { background: linear-gradient(135deg, #667eea, #764ba2); }
    .stat-blue .stat-value { color: #667eea; }

    .stat-orange { background: linear-gradient(135deg, #ff980011, #f4433611) !important; }
    .stat-orange .stat-icon { background: linear-gradient(135deg, #ff9800, #f44336); }
    .stat-orange .stat-value { color: #ff9800; }

    .stat-green { background: linear-gradient(135deg, #4caf5011, #43e97b11) !important; }
    .stat-green .stat-icon { background: linear-gradient(135deg, #4caf50, #43e97b); }
    .stat-green .stat-value { color: #4caf50; }

    .stat-purple { background: linear-gradient(135deg, #9c27b011, #e040fb11) !important; }
    .stat-purple .stat-icon { background: linear-gradient(135deg, #9c27b0, #e040fb); }
    .stat-purple .stat-value { color: #9c27b0; }

    .section { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
    .section-header h2 { font-size: 18px; font-weight: 600; margin: 0; display: flex; align-items: center; gap: 8px; color: #1a1a2e; }
    .section-header h2 mat-icon { color: #667eea; }

    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }
    .empty-state a { color: #667eea; text-decoration: none; font-weight: 500; }

    .apps-list { display: flex; flex-direction: column; gap: 12px; }
    .app-card { border-radius: 14px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .app-card:hover { border-color: #667eea44 !important; box-shadow: 0 4px 16px rgba(102,126,234,0.1) !important; }
    .app-card mat-card-content { display: flex; align-items: center; justify-content: space-between; padding: 16px !important; gap: 12px; flex-wrap: wrap; }
    .app-info { display: flex; align-items: center; gap: 16px; }
    .company-logo { width: 48px; height: 48px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .company-logo mat-icon { color: #667eea; }
    .app-details h3 { font-size: 15px; font-weight: 600; margin: 0 0 4px; color: #1a1a2e; }
    .app-details .company { font-size: 13px; color: #666; margin: 0; }
    .app-details .location { font-size: 12px; color: #999; margin: 2px 0 0; display: flex; align-items: center; gap: 2px; }
    .app-details .location mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .app-status { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: capitalize; }
    .status-pending { background: #fff3e0; color: #f57c00; }
    .status-accepted { background: #e8f5e9; color: #2e7d32; }
    .status-rejected { background: #ffebee; color: #c62828; }
    .status-withdrawn { background: #f3e5f5; color: #6a1b9a; }
    .app-date { font-size: 12px; color: #999; }

    @media (max-width: 768px) {
      .welcome-banner { padding: 20px; }
      .welcome-text h1 { font-size: 20px; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private appService = inject(ApplicationService);
  private internshipService = inject(InternshipService);

  loading = signal(true);
  recentApps = signal<Application[]>([]);
  stats = signal<any>({
    totalApplications: 0,
    pendingApplications: 0,
    acceptedApplications: 0,
    totalInternships: 0,
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.appService.getMyApplications({ limit: 5, page: 1 }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const apps = res.data.data;
          this.recentApps.set(apps);
          this.stats.update(s => ({
            ...s,
            totalApplications: res.data.total,
            pendingApplications: apps.filter(a => a.status === 'Pending').length,
            acceptedApplications: apps.filter(a => a.status === 'Accepted').length,
          }));
        }
      },
      error: () => {},
    });

    this.internshipService.getEligibleInternships().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.stats.update(s => ({ ...s, totalInternships: res.data.total }));
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
