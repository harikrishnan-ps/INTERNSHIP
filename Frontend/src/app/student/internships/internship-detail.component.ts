import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { InternshipService } from '../../services/internship.service';
import { ApplicationService } from '../../services/application.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { Internship } from '../../models/internship.model';

@Component({
  selector: 'app-internship-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatDividerModule, MatProgressBarModule, LoadingSpinnerComponent
  ],
  template: `
    <div class="detail-page">
      <button mat-button routerLink="/student/internships" class="back-btn" id="back-to-list-btn">
        <mat-icon>arrow_back</mat-icon> Back to Internships
      </button>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="detail-layout" *ngIf="!loading() && internship()">
        <!-- Main Info -->
        <div class="detail-main">
          <mat-card class="detail-card">
            <mat-card-content>
              <div class="detail-header">
                <div class="company-logo">
                  <mat-icon>business</mat-icon>
                </div>
                <div class="detail-title-area">
                  <h1>{{ internship()?.title }}</h1>
                  <p class="company">Host Partner</p>
                  <div class="tags">
                    <span class="type-badge type-remote">Remote</span>
                    <span class="tag"><mat-icon>location_on</mat-icon>Flexible Location</span>
                  </div>
                </div>
              </div>

              <mat-divider></mat-divider>

              <div class="detail-description">
                <h3>About the Role</h3>
                <p>{{ internship()?.description }}</p>
              </div>

              <div class="detail-section" *ngIf="internship()?.requiredSkills?.length">
                <h3><mat-icon>code</mat-icon> Required Skills</h3>
                <div class="skills-chips">
                  <mat-chip *ngFor="let skill of internship()?.requiredSkills" class="skill-chip">{{ skill }}</mat-chip>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Sidebar -->
        <div class="detail-sidebar">
          <mat-card class="sidebar-card action-card">
            <mat-card-content>
              <h3 class="sidebar-title">Status</h3>
              <div class="eligibility-status">
                <mat-icon>check_circle</mat-icon>
                <span>You are eligible to apply</span>
              </div>
              <button mat-flat-button color="primary" class="apply-btn full-width"
                      (click)="onApply()"
                      [disabled]="applied() || applying()"
                      id="apply-now-btn">
                <mat-icon>{{ applied() ? 'check_circle' : 'send' }}</mat-icon>
                {{ applying() ? 'Applying...' : (applied() ? 'Applied!' : 'Apply Now') }}
              </button>
            </mat-card-content>
          </mat-card>

          <mat-card class="sidebar-card">
            <mat-card-content>
              <h3 class="sidebar-title">Key Details</h3>
              <div class="criteria-list">
                <div class="criteria-item">
                  <mat-icon>school</mat-icon>
                  <div>
                    <span class="criteria-label">Minimum CGPA</span>
                    <span class="criteria-value">{{ internship()?.minimumCgpa }}</span>
                  </div>
                </div>
                <div class="criteria-item">
                  <mat-icon>done_all</mat-icon>
                  <div>
                    <span class="criteria-label">Max Backlogs</span>
                    <span class="criteria-value">{{ internship()?.maximumBacklogs }}</span>
                  </div>
                </div>
                <div class="criteria-item">
                  <mat-icon>group</mat-icon>
                  <div>
                    <span class="criteria-label">Openings</span>
                    <span class="criteria-value">{{ internship()?.openings }}</span>
                  </div>
                </div>
                <div class="criteria-item">
                  <mat-icon>event</mat-icon>
                  <div>
                    <span class="criteria-label">Deadline</span>
                    <span class="criteria-value">{{ internship()?.deadline | date:'mediumDate' }}</span>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-page { max-width: 1100px; margin: 0 auto; }
    .back-btn { margin-bottom: 20px; color: #667eea !important; }
    .detail-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; align-items: start; }
    .detail-card, .sidebar-card { border-radius: 18px !important; box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; }
    mat-card-content { padding: 24px !important; }
    .detail-header { display: flex; gap: 20px; margin-bottom: 20px; align-items: flex-start; }
    .company-logo { width: 64px; height: 64px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .company-logo mat-icon { color: #667eea; font-size: 32px; }
    .detail-title-area h1 { font-size: 22px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .company { color: #666; font-size: 15px; margin: 0 0 12px; }
    .tags { display: flex; gap: 8px; flex-wrap: wrap; }
    .type-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: capitalize; }
    .type-remote { background: #e3f2fd; color: #1565c0; }
    .tag { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #666; background: #f5f5f5; padding: 4px 10px; border-radius: 10px; }
    .tag mat-icon { font-size: 14px; width: 14px; height: 14px; }
    mat-divider { margin: 20px 0 !important; }
    .detail-description h3, .detail-section h3 { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 12px; display: flex; align-items: center; gap: 8px; }
    .detail-section h3 mat-icon { color: #667eea; }
    .detail-description p { color: #555; line-height: 1.7; margin: 0; }
    .detail-section { margin-top: 20px; }
    .skills-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-chip { background: #f0f2ff !important; color: #667eea !important; }
    .action-card { background: #fafaff !important; border: 1px solid #e2e8f0 !important; }
    .eligibility-status { display: flex; align-items: center; gap: 8px; color: #2e7d32; font-weight: 600; font-size: 14px; margin-bottom: 20px; }
    .eligibility-status mat-icon { color: #2e7d32; }
    .apply-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; }
    .full-width { width: 100%; }
    .sidebar-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 16px; }
    .criteria-list { display: flex; flex-direction: column; gap: 14px; }
    .criteria-item { display: flex; align-items: center; gap: 12px; }
    .criteria-item mat-icon { color: #667eea; }
    .criteria-label { display: block; font-size: 12px; color: #999; }
    .criteria-value { display: block; font-size: 14px; font-weight: 600; color: #1a1a2e; }
    @media (max-width: 768px) { .detail-layout { grid-template-columns: 1fr; } }
  `]
})
export class InternshipDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private internshipService = inject(InternshipService);
  private appService = inject(ApplicationService);
  private notify = inject(NotificationService);

  loading = signal(true);
  applying = signal(false);
  applied = signal(false);
  internship = signal<Internship | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/student/internships']); return; }
    this.internshipService.getInternshipById(id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.internship.set(res.data);
          // Check if already applied
          this.appService.getMyApplications().subscribe({
            next: (appsRes) => {
              if (appsRes.success && appsRes.data) {
                const list = appsRes.data.data;
                const hasApplied = list.some(a => a.internshipId === Number(id));
                this.applied.set(hasApplied);
              }
              this.loading.set(false);
            },
            error: () => this.loading.set(false)
          });
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  onApply(): void {
    const i = this.internship();
    if (!i) return;

    if (confirm(`Are you sure you want to apply for the "${i.title}" internship?`)) {
      this.applying.set(true);
      this.appService.applyForInternship(i.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success('Application submitted successfully!');
            this.applied.set(true);
          }
          this.applying.set(false);
        },
        error: () => this.applying.set(false),
      });
    }
  }
}
