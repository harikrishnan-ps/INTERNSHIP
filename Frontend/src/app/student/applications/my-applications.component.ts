import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApplicationService } from '../../services/application.service';
import { NotificationService } from '../../services/notification.service';
import { Application } from '../../models/application.model';

@Component({
  selector: 'app-my-applications',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTabsModule, MatChipsModule, MatProgressSpinnerModule,
    MatTooltipModule
  ],
  template: `
    <div class="applications-page">
      <div class="page-header">
        <h1>My Applications</h1>
        <p>Track the status of all your internship applications.</p>
      </div>

      <!-- Status Tabs -->
      <mat-tab-group animationDuration="200ms" class="status-tabs" *ngIf="!loading()">
        <mat-tab label="All ({{ allApps().length }})">
          <ng-container *ngTemplateOutlet="appList; context: { apps: allApps() }"></ng-container>
        </mat-tab>
        <mat-tab label="Pending ({{ pendingApps().length }})">
          <ng-container *ngTemplateOutlet="appList; context: { apps: pendingApps() }"></ng-container>
        </mat-tab>
        <mat-tab label="Accepted ({{ acceptedApps().length }})">
          <ng-container *ngTemplateOutlet="appList; context: { apps: acceptedApps() }"></ng-container>
        </mat-tab>
        <mat-tab label="Rejected ({{ rejectedApps().length }})">
          <ng-container *ngTemplateOutlet="appList; context: { apps: rejectedApps() }"></ng-container>
        </mat-tab>
      </mat-tab-group>

      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="40"></mat-progress-spinner>
      </div>

      <ng-template #appList let-apps="apps">
        <div class="tab-content">
          <div class="empty-state" *ngIf="apps.length === 0">
            <mat-icon>inbox</mat-icon>
            <p>No applications in this category.</p>
            <button mat-flat-button color="primary" routerLink="/student/internships" id="find-internships-btn">Find Internships</button>
          </div>

          <div class="apps-list" *ngIf="apps.length > 0">
            <mat-card class="app-card" *ngFor="let app of apps" id="app-card-{{ app.id }}">
              <mat-card-content>
                <div class="app-layout">
                  <div class="company-avatar">
                    <mat-icon>business</mat-icon>
                  </div>

                  <div class="app-main">
                    <div class="app-top">
                      <div>
                        <h3>{{ app.internship?.title || 'Internship Role' }}</h3>
                        <p class="company">Host Partner</p>
                      </div>
                      <span class="status-badge" [ngClass]="'status-' + app.status">
                        <mat-icon>{{ getStatusIcon(app.status) }}</mat-icon>
                        {{ app.status }}
                      </span>
                    </div>

                    <div class="app-meta">
                      <span *ngIf="app.internship?.minimumCgpa"><mat-icon>school</mat-icon>Min CGPA: {{ app.internship?.minimumCgpa }}</span>
                      <span><mat-icon>calendar_today</mat-icon>Applied on {{ app.appliedAt | date:'mediumDate' }}</span>
                    </div>

                    <div class="app-actions">
                      <button mat-stroked-button [routerLink]="['/student/internships', app.internshipId]"
                              id="view-internship-from-app-{{ app.id }}">
                        <mat-icon>visibility</mat-icon> View Details
                      </button>
                    </div>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .applications-page { max-width: 900px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }

    .status-tabs { background: white; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); overflow: hidden; }
    .tab-content { padding: 20px; min-height: 200px; }

    .center-spinner { display: flex; justify-content: center; padding: 60px; }

    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 56px; width: 56px; height: 56px; display: block; margin: 0 auto 12px; }
    .empty-state p { margin: 0 0 16px; }

    .apps-list { display: flex; flex-direction: column; gap: 14px; }
    .app-card { border-radius: 14px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .app-card:hover { box-shadow: 0 4px 16px rgba(102,126,234,0.1) !important; border-color: #667eea33 !important; }
    mat-card-content { padding: 20px !important; }

    .app-layout { display: flex; gap: 16px; }
    .company-avatar { width: 52px; height: 52px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .company-avatar mat-icon { color: #667eea; font-size: 26px; }
    .app-main { flex: 1; min-width: 0; }

    .app-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .app-top h3 { font-size: 16px; font-weight: 600; margin: 0 0 4px; color: #1a1a2e; }
    .app-top .company { color: #666; font-size: 13px; margin: 0; }

    .status-badge { display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .status-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .status-Pending { background: #fff3e0; color: #e65100; }
    .status-Accepted { background: #e8f5e9; color: #1b5e20; }
    .status-Rejected { background: #ffebee; color: #b71c1c; }

    .app-meta { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .app-meta span { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #888; }
    .app-meta mat-icon { font-size: 14px; width: 14px; height: 14px; }

    .app-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .app-actions button { font-size: 13px !important; border-radius: 8px !important; }
  `]
})
export class MyApplicationsComponent implements OnInit {
  private appService = inject(ApplicationService);

  loading = signal(true);
  allApps = signal<Application[]>([]);
  pendingApps = signal<Application[]>([]);
  acceptedApps = signal<Application[]>([]);
  rejectedApps = signal<Application[]>([]);

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      Pending: 'hourglass_empty',
      Accepted: 'check_circle',
      Rejected: 'cancel',
    };
    return icons[status] || 'info';
  }

  ngOnInit(): void {
    this.loadApplications();
  }

  private loadApplications(): void {
    this.loading.set(true);
    this.appService.getMyApplications().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const apps = res.data.data;
          this.allApps.set(apps);
          this.pendingApps.set(apps.filter(a => a.status === 'Pending'));
          this.acceptedApps.set(apps.filter(a => a.status === 'Accepted'));
          this.rejectedApps.set(apps.filter(a => a.status === 'Rejected'));
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
