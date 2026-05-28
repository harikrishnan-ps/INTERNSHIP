import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardStats } from '../../models/shared.model';

interface AnalyticsStat { label: string; value: number | string; icon: string; color: string; }

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule],
  template: `
    <div class="analytics-page">
      <div class="page-header">
        <h1>Analytics & Statistics</h1>
        <p>Portal-wide performance overview, application statuses, and student counts.</p>
      </div>

      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <div *ngIf="!loading()">
        <!-- Key Metrics -->
        <div class="metrics-grid">
          <mat-card class="metric-card" *ngFor="let stat of stats()">
            <mat-card-content>
              <div class="metric-icon" [style.background]="stat.color">
                <mat-icon>{{ stat.icon }}</mat-icon>
              </div>
              <div class="metric-value">{{ stat.value }}</div>
              <div class="metric-label">{{ stat.label }}</div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Application Status Breakdown -->
        <mat-card class="breakdown-card">
          <mat-card-content>
            <h2 class="section-title"><mat-icon>pie_chart</mat-icon> Application Status Breakdown</h2>
            <div class="breakdown-bars">
              <div class="bar-row" *ngFor="let bar of breakdown()">
                <div class="bar-label">
                  <span class="status-dot" [style.background]="bar.color"></span>
                  {{ bar.label }}
                </div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width]="bar.pct + '%'" [style.background]="bar.color"></div>
                </div>
                <div class="bar-count">{{ bar.count }}</div>
                <div class="bar-pct">{{ bar.pct }}%</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Internship Application Analytics -->
        <mat-card class="distribution-card" *ngIf="internshipAnalytics().length > 0">
          <mat-card-content>
            <h2 class="section-title"><mat-icon>bar_chart</mat-icon> Internship Wise Applicant Counts</h2>
            <div class="analytics-rows">
              <div class="internship-stat-row" *ngFor="let item of internshipAnalytics()">
                <div class="internship-title-area">
                  <mat-icon>work_outline</mat-icon>
                  <span>{{ item.title }}</span>
                </div>
                <div class="internship-details">
                  <span class="openings-badge">{{ item.openings }} openings</span>
                  <span class="applicants-count"><strong>{{ item.applicationCount }}</strong> applicants</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .analytics-page { max-width: 1100px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }
    .center-spinner { display: flex; justify-content: center; padding: 60px; }

    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .metric-card { border-radius: 18px !important; text-align: center; transition: all 0.2s !important; }
    .metric-card:hover { transform: translateY(-4px) !important; box-shadow: 0 10px 28px rgba(0,0,0,0.1) !important; }
    mat-card-content { padding: 24px !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 10px !important; }
    .metric-icon { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
    .metric-icon mat-icon { color: white; font-size: 28px; width: 28px; height: 28px; }
    .metric-value { font-size: 36px; font-weight: 700; color: #1a1a2e; line-height: 1; }
    .metric-label { font-size: 13px; color: #666; }

    .breakdown-card, .distribution-card { border-radius: 20px !important; box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; margin-bottom: 20px; }
    .breakdown-card mat-card-content, .distribution-card mat-card-content { padding: 24px !important; display: block !important; }
    .section-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 20px; display: flex; align-items: center; gap: 8px; }
    .section-title mat-icon { color: #667eea; }

    .breakdown-bars { display: flex; flex-direction: column; gap: 16px; }
    .bar-row { display: grid; grid-template-columns: 140px 1fr 50px 50px; align-items: center; gap: 12px; }
    .bar-label { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #555; }
    .status-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .bar-track { height: 10px; background: #f0f0f0; border-radius: 10px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 10px; transition: width 0.8s ease; }
    .bar-count { font-size: 14px; font-weight: 600; color: #1a1a2e; text-align: right; }
    .bar-pct { font-size: 13px; color: #999; text-align: right; }

    .analytics-rows { display: flex; flex-direction: column; gap: 12px; }
    .internship-stat-row { display: flex; align-items: center; justify-content: space-between; background: #f8f9ff; border-radius: 12px; padding: 14px 20px; border: 1px solid #e0e4ff; }
    .internship-title-area { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; color: #1a1a2e; }
    .internship-title-area mat-icon { color: #667eea; }
    .internship-details { display: flex; align-items: center; gap: 16px; }
    .openings-badge { font-size: 11px; background: #fff3e0; color: #e65100; padding: 2px 8px; border-radius: 8px; }
    .applicants-count { font-size: 13px; color: #555; }

    @media (max-width: 600px) {
      .bar-row { grid-template-columns: 100px 1fr 40px 40px; gap: 8px; }
      .internship-stat-row { flex-direction: column; align-items: flex-start; gap: 8px; }
    }
  `]
})
export class AdminAnalyticsComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  loading = signal(true);
  stats = signal<AnalyticsStat[]>([]);
  breakdown = signal<{ label: string; count: number; pct: number; color: string }[]>([]);
  internshipAnalytics = signal<any[]>([]);

  ngOnInit(): void {
    this.dashboardService.getStats().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const s = res.data;
          const total = s.totalApplications;
          const pending = s.pendingApplications;
          const accepted = s.acceptedApplications;
          const rejected = s.rejectedApplications;

          this.stats.set([
            { label: 'Total Internships', value: s.totalInternships, icon: 'work', color: 'linear-gradient(135deg,#667eea,#764ba2)' },
            { label: 'Total Students', value: s.totalStudents, icon: 'people', color: 'linear-gradient(135deg,#00b0ff,#0091ea)' },
            { label: 'Total Applications', value: total, icon: 'assignment', color: 'linear-gradient(135deg,#9c27b0,#e040fb)' },
            { label: 'Pending Review', value: pending, icon: 'pending_actions', color: 'linear-gradient(135deg,#ff9800,#f44336)' },
            { label: 'Accepted', value: accepted, icon: 'check_circle', color: 'linear-gradient(135deg,#4caf50,#43e97b)' },
            { label: 'Acceptance Rate', value: total ? Math.round(accepted / total * 100) + '%' : '0%', icon: 'trending_up', color: 'linear-gradient(135deg,#00bcd4,#006064)' },
          ]);

          this.breakdown.set([
            { label: 'Pending', count: pending, pct: total ? Math.round(pending / total * 100) : 0, color: '#ff9800' },
            { label: 'Accepted', count: accepted, pct: total ? Math.round(accepted / total * 100) : 0, color: '#4caf50' },
            { label: 'Rejected', count: rejected, pct: total ? Math.round(rejected / total * 100) : 0, color: '#f44336' },
          ]);
        }

        // Fetch per-internship analytics
        this.dashboardService.getAnalytics().subscribe({
          next: (analRes) => {
            if (analRes.success && analRes.data) {
              this.internshipAnalytics.set(analRes.data);
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      },
      error: () => this.loading.set(false),
    });
  }
}
