import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { DashboardService } from '../../services/dashboard.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { DashboardStats } from '../../models/shared.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatIconModule, MatButtonModule,
    MatProgressBarModule, MatDividerModule, LoadingSpinnerComponent
  ],
  template: `
    <div class="admin-dashboard">
      <!-- Banner -->
      <div class="admin-banner">
        <div class="banner-content">
          <div class="banner-text">
            <div class="admin-badge"><mat-icon>verified_user</mat-icon> Administrator</div>
            <h1>Admin Dashboard</h1>
            <p>Manage internships, applications, and portal settings.</p>
          </div>
          <div class="banner-actions">
            <button mat-flat-button routerLink="/admin/internships" id="create-internship-quick-btn" class="quick-btn">
              <mat-icon>add_circle</mat-icon> New Internship
            </button>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <!-- Stats Grid -->
      <div class="stats-grid" *ngIf="!loading()">
        <mat-card class="stat-card" routerLink="/admin/internships">
          <mat-card-content>
            <div class="stat-icon blue"><mat-icon>work</mat-icon></div>
            <div>
              <div class="stat-val">{{ stats().activeInternships }}</div>
              <div class="stat-lbl">Active Internships</div>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" routerLink="/admin/applications">
          <mat-card-content>
            <div class="stat-icon purple"><mat-icon>assignment</mat-icon></div>
            <div>
              <div class="stat-val">{{ stats().totalApplications }}</div>
              <div class="stat-lbl">Total Applications</div>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" routerLink="/admin/applications">
          <mat-card-content>
            <div class="stat-icon orange"><mat-icon>pending_actions</mat-icon></div>
            <div>
              <div class="stat-val">{{ stats().pendingApplications }}</div>
              <div class="stat-lbl">Pending Review</div>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" routerLink="/admin/applications">
          <mat-card-content>
            <div class="stat-icon green"><mat-icon>check_circle</mat-icon></div>
            <div>
              <div class="stat-val">{{ stats().acceptedApplications }}</div>
              <div class="stat-lbl">Accepted</div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Quick Links -->
      <div class="quick-links-grid" *ngIf="!loading()">
        <mat-card class="quick-card" routerLink="/admin/internships">
          <mat-card-content>
            <div class="qc-icon blue"><mat-icon>work</mat-icon></div>
            <h3>Manage Internships</h3>
            <p>Create, edit, and delete internship listings</p>
            <button mat-button color="primary" id="go-internships-btn">Open <mat-icon>arrow_forward</mat-icon></button>
          </mat-card-content>
        </mat-card>
        <mat-card class="quick-card" routerLink="/admin/applications">
          <mat-card-content>
            <div class="qc-icon purple"><mat-icon>assignment_turned_in</mat-icon></div>
            <h3>Review Applications</h3>
            <p>Accept or reject student applications</p>
            <button mat-button color="primary" id="go-applications-btn">Open <mat-icon>arrow_forward</mat-icon></button>
          </mat-card-content>
        </mat-card>
        <mat-card class="quick-card" routerLink="/admin/materials">
          <mat-card-content>
            <div class="qc-icon teal"><mat-icon>menu_book</mat-icon></div>
            <h3>Study Materials</h3>
            <p>Upload resources for students</p>
            <button mat-button color="primary" id="go-materials-btn">Open <mat-icon>arrow_forward</mat-icon></button>
          </mat-card-content>
        </mat-card>
        <mat-card class="quick-card" routerLink="/admin/feedback">
          <mat-card-content>
            <div class="qc-icon amber"><mat-icon>rate_review</mat-icon></div>
            <h3>Feedback</h3>
            <p>Open / close form and view responses</p>
            <button mat-button color="primary" id="go-feedback-btn">Open <mat-icon>arrow_forward</mat-icon></button>
          </mat-card-content>
        </mat-card>
        <mat-card class="quick-card" routerLink="/admin/analytics">
          <mat-card-content>
            <div class="qc-icon red"><mat-icon>bar_chart</mat-icon></div>
            <h3>Analytics</h3>
            <p>View statistics and portal insights</p>
            <button mat-button color="primary" id="go-analytics-btn">Open <mat-icon>arrow_forward</mat-icon></button>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard { max-width: 1200px; margin: 0 auto; }
    .admin-banner { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%); border-radius: 20px; padding: 32px; margin-bottom: 28px; box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
    .banner-content { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .admin-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(233,69,96,0.2); color: #e94560; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 20px; margin-bottom: 12px; border: 1px solid rgba(233,69,96,0.3); text-transform: uppercase; letter-spacing: 1px; }
    .admin-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .banner-text h1 { font-size: 26px; font-weight: 700; color: white; margin: 0 0 6px; }
    .banner-text p { color: rgba(255,255,255,0.6); margin: 0; font-size: 14px; }
    .quick-btn { background: rgba(233,69,96,0.2) !important; color: white !important; border-radius: 12px !important; font-weight: 600 !important; border: 1px solid rgba(233,69,96,0.4) !important; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 28px; }
    .stat-card { border-radius: 16px !important; cursor: pointer; transition: all 0.2s !important; }
    .stat-card:hover { transform: translateY(-4px) !important; box-shadow: 0 12px 28px rgba(0,0,0,0.12) !important; }
    .stat-card mat-card-content { display: flex; align-items: center; gap: 16px; padding: 24px !important; }
    .stat-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .stat-icon mat-icon { font-size: 26px; width: 26px; height: 26px; color: white; }
    .blue { background: linear-gradient(135deg, #667eea, #764ba2); }
    .purple { background: linear-gradient(135deg, #9c27b0, #e040fb); }
    .orange { background: linear-gradient(135deg, #ff9800, #f44336); }
    .green { background: linear-gradient(135deg, #4caf50, #43e97b); }
    .teal { background: linear-gradient(135deg, #009688, #4db6ac); }
    .amber { background: linear-gradient(135deg, #ffc107, #ff9800); }
    .red { background: linear-gradient(135deg, #e94560, #c1121f); }
    .stat-val { font-size: 32px; font-weight: 700; color: #1a1a2e; line-height: 1; }
    .stat-lbl { font-size: 13px; color: #666; margin-top: 4px; }
    .quick-links-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
    .quick-card { border-radius: 18px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; cursor: pointer; }
    .quick-card:hover { transform: translateY(-4px) !important; box-shadow: 0 10px 28px rgba(0,0,0,0.1) !important; border-color: #667eea33 !important; }
    .quick-card mat-card-content { padding: 20px !important; display: flex; flex-direction: column; gap: 8px; }
    .qc-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 4px; }
    .qc-icon mat-icon { color: white; font-size: 24px; }
    .quick-card h3 { font-size: 15px; font-weight: 600; margin: 0; color: #1a1a2e; }
    .quick-card p { font-size: 13px; color: #666; margin: 0; line-height: 1.4; }
    .quick-card button { align-self: flex-start; padding: 0 !important; font-size: 13px !important; }
    .quick-card button mat-icon { font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  loading = signal(true);
  stats = signal<DashboardStats>({
    totalStudents: 0,
    totalInternships: 0,
    activeInternships: 0,
    expiredInternships: 0,
    totalApplications: 0,
    pendingApplications: 0,
    acceptedApplications: 0,
    rejectedApplications: 0,
    totalStudyMaterials: 0,
    totalFeedbacks: 0,
    verifiedStudents: 0,
    unverifiedStudents: 0
  });

  ngOnInit(): void {
    this.dashboardService.getStats().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.stats.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
