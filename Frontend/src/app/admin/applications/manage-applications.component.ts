import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { ApplicationService } from '../../services/application.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { Application } from '../../models/application.model';

@Component({
  selector: 'app-manage-applications',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSelectModule, MatTabsModule,
    MatProgressSpinnerModule, MatTooltipModule, MatDialogModule,
    MatPaginatorModule, MatChipsModule
  ],
  template: `
    <div class="manage-applications">
      <div class="page-header">
        <div>
          <h1>Manage Applications</h1>
          <p>Review, accept, or reject student internship applications.</p>
        </div>
      </div>

      <!-- Filters -->
      <mat-card class="filter-card">
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search by student name or internship title...</mat-label>
              <input matInput [value]="search()" (input)="onSearch($event)" id="app-search">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="status-filter">
              <mat-label>Filter Status</mat-label>
              <mat-select [(value)]="statusFilter" (selectionChange)="onStatusChange()">
                <mat-option value="">All Statuses</mat-option>
                <mat-option value="Pending">Pending</mat-option>
                <mat-option value="Accepted">Accepted</mat-option>
                <mat-option value="Rejected">Rejected</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <!-- Applications list -->
      <div class="apps-list" *ngIf="!loading()">
        <mat-card class="app-row" *ngFor="let app of displayedApplications()" id="admin-app-{{ app.id }}">
          <mat-card-content>
            <div class="app-layout">
              <div class="student-avatar">
                {{ getInitials(app.student?.name) }}
              </div>
              <div class="app-info">
                <div class="app-top">
                  <div>
                    <h3>{{ app.student?.name || 'Student Candidate' }}</h3>
                    <p class="student-meta">{{ app.student?.college }} · {{ app.student?.email }}</p>
                  </div>
                  <span class="status-badge" [ngClass]="'status-' + app.status">{{ app.status }}</span>
                </div>

                <div class="internship-info">
                  <mat-icon>work</mat-icon>
                  <span>Applied for: <strong>{{ app.internship?.title || 'Internship Listing' }}</strong></span>
                </div>

                <div class="academic-row">
                  <span class="academic-chip"><mat-icon>school</mat-icon>CGPA: {{ app.student?.cgpa }}</span>
                  <span class="academic-chip" [class.backlog-warning]="(app.student?.backlogCount || 0) > 0">
                    <mat-icon>warning</mat-icon>Backlogs: {{ app.student?.backlogCount || 0 }}
                  </span>
                  <span class="academic-chip"><mat-icon>calendar_today</mat-icon>Applied: {{ app.appliedAt | date:'mediumDate' }}</span>
                  
                  <a *ngIf="app.student?.resumePath" [href]="getDownloadUrl(app.student?.resumePath)" target="_blank" class="resume-link" id="resume-{{ app.id }}">
                    <mat-icon>description</mat-icon> Resume / CV
                  </a>

                  <a *ngIf="app.student?.academicDocumentPath" [href]="getDownloadUrl(app.student?.academicDocumentPath)" target="_blank" class="resume-link marks-link" id="marks-{{ app.id }}">
                    <mat-icon>workspace_premium</mat-icon> Academic Docs
                  </a>
                </div>

                <div class="action-row" *ngIf="app.status === 'Pending'">
                  <button mat-flat-button class="accept-btn" (click)="updateStatus(app, 'Accepted')" id="accept-btn-{{ app.id }}">
                    <mat-icon>check_circle</mat-icon> Accept Application
                  </button>
                  <button mat-stroked-button color="warn" (click)="updateStatus(app, 'Rejected')" id="reject-btn-{{ app.id }}">
                    <mat-icon>cancel</mat-icon> Reject Application
                  </button>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <div class="empty-state" *ngIf="displayedApplications().length === 0">
          <mat-icon>inbox</mat-icon>
          <p>No applications found matching your criteria.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .manage-applications { max-width: 1000px; margin: 0 auto; }
    .page-header { margin-bottom: 20px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }

    .filter-card { border-radius: 16px !important; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; }
    mat-card-content { padding: 16px !important; }
    .filters { display: flex; gap: 12px; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 200px; }
    .status-filter { width: 160px; }

    .center-spinner { display: flex; justify-content: center; padding: 60px; }

    .apps-list { display: flex; flex-direction: column; gap: 14px; }
    .app-row { border-radius: 16px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .app-row:hover { border-color: #667eea33 !important; box-shadow: 0 4px 16px rgba(102,126,234,0.08) !important; }
    .app-row mat-card-content { padding: 20px !important; }
    .app-layout { display: flex; gap: 16px; }

    .student-avatar { width: 48px; height: 48px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; font-size: 16px; flex-shrink: 0; }

    .app-info { flex: 1; min-width: 0; }
    .app-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
    .app-top h3 { font-size: 15px; font-weight: 600; margin: 0 0 3px; color: #1a1a2e; }
    .student-meta { font-size: 12px; color: #666; margin: 0; }

    .status-badge { display: inline-flex; align-items: center; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .status-Pending { background: #fff3e0; color: #e65100; }
    .status-Accepted { background: #e8f5e9; color: #1b5e20; }
    .status-Rejected { background: #ffebee; color: #b71c1c; }

    .internship-info { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #555; margin-bottom: 10px; }
    .internship-info mat-icon { font-size: 16px; width: 16px; height: 16px; color: #667eea; }

    .academic-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; align-items: center; }
    .academic-chip { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; color: #555; background: #f8f9ff; padding: 4px 10px; border-radius: 8px; border: 1px solid #e0e4ff; }
    .academic-chip mat-icon { font-size: 13px; width: 13px; height: 13px; color: #667eea; }
    .backlog-warning { background: #fff8e1; border-color: #ffe082; color: #e65100; }
    .backlog-warning mat-icon { color: #ff9800; }
    .resume-link { display: inline-flex; align-items: center; gap: 4px; color: #667eea; font-size: 12px; text-decoration: none; background: #f0f2ff; padding: 4px 10px; border-radius: 8px; border: 1px solid #c8d0ff; }
    .resume-link mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .marks-link { background: #e0f7fa; color: #006064; border-color: #b2ebf2; }
    .marks-link mat-icon { color: #00838f; }

    .action-row { display: flex; gap: 8px; }
    .action-row button { font-size: 13px !important; border-radius: 8px !important; }
    .accept-btn { background: linear-gradient(135deg, #4caf50, #43e97b) !important; color: white !important; }

    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }
  `]
})
export class ManageApplicationsComponent implements OnInit {
  private appService = inject(ApplicationService);
  private notify = inject(NotificationService);
  private dialog = inject(MatDialog);

  loading = signal(true);
  applications = signal<Application[]>([]);
  search = signal('');
  statusFilter = '';

  displayedApplications = computed(() => {
    const q = this.search().toLowerCase().trim();
    let list = this.applications();
    if (this.statusFilter) {
      list = list.filter(a => a.status === this.statusFilter);
    }
    if (!q) return list;
    return list.filter(a =>
      (a.student?.name && a.student.name.toLowerCase().includes(q)) ||
      (a.student?.college && a.student.college.toLowerCase().includes(q)) ||
      (a.internship?.title && a.internship.title.toLowerCase().includes(q))
    );
  });

  getInitials(name?: string): string {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  ngOnInit(): void { this.loadApplications(); }

  loadApplications(): void {
    this.loading.set(true);
    this.appService.getAllApplications().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.applications.set(res.data.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(e: Event): void {
    this.search.set((e.target as HTMLInputElement).value || '');
  }

  onStatusChange(): void {
    // Dynamically filtered on frontend by computed displayedApplications
  }

  updateStatus(app: Application, status: 'Accepted' | 'Rejected'): void {
    const action = status === 'Accepted' ? 'accept' : 'reject';
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `${status} Application`,
        message: `Are you sure you want to ${action} the application from "${app.student?.name}"?`,
        type: status === 'Accepted' ? 'info' : 'danger',
        confirmLabel: status,
      }
    });
    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.appService.updateApplicationStatus(app.id, status).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success(`Application has been ${status.toLowerCase()}!`);
            this.loadApplications();
          }
        }
      });
    });
  }

  getDownloadUrl(path: string | undefined): string {
    if (!path) return '#';
    return `http://localhost:5000/${path}`;
  }
}
