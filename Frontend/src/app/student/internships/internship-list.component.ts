import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { InternshipService } from '../../services/internship.service';
import { ApplicationService } from '../../services/application.service';
import { NotificationService } from '../../services/notification.service';
import { Internship } from '../../models/internship.model';

@Component({
  selector: 'app-internship-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatChipsModule,
    MatSelectModule, MatPaginatorModule, MatProgressSpinnerModule,
    MatBadgeModule, MatTooltipModule
  ],
  template: `
    <div class="internships-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1>Available Internships</h1>
          <p>Only showing internships you are eligible for based on your CGPA and backlog status.</p>
        </div>
        <div class="header-badge">
          <mat-icon>verified</mat-icon>
          Eligibility Verified
        </div>
      </div>

      <!-- Filters -->
      <mat-card class="filter-card">
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search internships by title, description or skills...</mat-label>
              <input matInput [value]="searchQuery()" (input)="onSearch($event)" id="internship-search">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <button mat-stroked-button (click)="clearFilters()" *ngIf="searchQuery()" id="clear-filters-btn">
              <mat-icon>clear</mat-icon> Clear
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading -->
      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <!-- Results info -->
      <div class="results-info" *ngIf="!loading()">
        Showing {{ displayedInternships().length }} internships
      </div>

      <!-- Internship Cards -->
      <div class="internships-grid" *ngIf="!loading()">
        <mat-card class="internship-card" *ngFor="let internship of displayedInternships()" id="internship-card-{{ internship.id }}">
          <mat-card-content>
            <div class="card-top">
              <div class="company-logo">
                <mat-icon>business</mat-icon>
              </div>
              <div class="internship-meta">
                <span class="type-badge type-remote">Remote</span>
                <span class="deadline" *ngIf="getDaysLeft(internship.deadline) > 0">
                  <mat-icon>schedule</mat-icon>{{ getDaysLeft(internship.deadline) }}d left
                </span>
              </div>
            </div>

            <h3 class="internship-title">{{ internship.title }}</h3>
            <p class="company-name"><mat-icon>business</mat-icon>Host Partner</p>

            <div class="info-row">
              <span><mat-icon>location_on</mat-icon>Multiple Locations</span>
              <span><mat-icon>schedule</mat-icon>Flexible Duration</span>
            </div>

            <div class="stipend-row">
              <span class="stipend">Unpaid / Competitive</span>
              <span class="openings">{{ internship.openings }} openings</span>
            </div>

            <div class="eligibility-row">
              <span class="eligibility-chip"><mat-icon>school</mat-icon>Min CGPA: {{ internship.minimumCgpa }}</span>
              <span class="eligibility-chip"><mat-icon>done_all</mat-icon>Max Backlogs: {{ internship.maximumBacklogs }}</span>
            </div>

            <div class="skills-row">
              <mat-chip *ngFor="let skill of (internship.requiredSkills || []).slice(0, 3)" class="skill-chip">{{ skill }}</mat-chip>
              <span *ngIf="internship.requiredSkills && internship.requiredSkills.length > 3" class="more-skills">+{{ internship.requiredSkills.length - 3 }}</span>
            </div>

            <div class="card-actions">
              <button mat-stroked-button [routerLink]="['/student/internships', internship.id]" id="view-internship-{{ internship.id }}">
                <mat-icon>visibility</mat-icon> View Details
              </button>
              <button mat-flat-button color="primary" (click)="quickApply(internship)" id="apply-btn-{{ internship.id }}">
                <mat-icon>send</mat-icon> Apply Now
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Empty state -->
      <div class="empty-state" *ngIf="!loading() && displayedInternships().length === 0">
        <mat-icon>search_off</mat-icon>
        <h3>No Internships Found</h3>
        <p>There are no active internships matching your criteria or search.</p>
      </div>
    </div>
  `,
  styles: [`
    .internships-page { max-width: 1200px; margin: 0 auto; }

    .page-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      margin-bottom: 24px; gap: 16px;
    }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; font-size: 14px; }
    .header-badge {
      display: inline-flex; align-items: center; gap: 6px;
      background: linear-gradient(135deg, #43e97b22, #38f9d722);
      color: #2e7d32; padding: 8px 14px; border-radius: 20px;
      font-size: 13px; font-weight: 600; white-space: nowrap;
      border: 1px solid #43e97b44;
    }
    .header-badge mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .filter-card { border-radius: 16px !important; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; }
    mat-card-content { padding: 16px !important; }
    .filters { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 200px; }

    .center-spinner { display: flex; justify-content: center; padding: 60px; }
    .results-info { color: #666; font-size: 14px; margin-bottom: 16px; }

    .internships-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; }

    .internship-card {
      border-radius: 18px !important;
      border: 1px solid #f0f0f0 !important;
      transition: all 0.25s ease !important;
      overflow: hidden;
    }
    .internship-card:hover {
      transform: translateY(-4px) !important;
      box-shadow: 0 12px 32px rgba(102,126,234,0.15) !important;
      border-color: #667eea44 !important;
    }
    .internship-card mat-card-content { padding: 20px !important; }

    .card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
    .company-logo {
      width: 48px; height: 48px; border-radius: 12px;
      background: linear-gradient(135deg, #667eea11, #764ba211);
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .company-logo mat-icon { color: #667eea; font-size: 24px; }
    .internship-meta { display: flex; align-items: center; gap: 8px; }
    .type-badge { padding: 3px 10px; border-radius: 10px; font-size: 11px; font-weight: 600; text-transform: capitalize; }
    .type-remote { background: #e3f2fd; color: #1565c0; }
    .deadline { display: flex; align-items: center; gap: 3px; font-size: 12px; color: #e64a19; }
    .deadline mat-icon { font-size: 14px; width: 14px; height: 14px; }

    .internship-title { font-size: 16px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; line-height: 1.3; }
    .company-name { display: flex; align-items: center; gap: 4px; color: #666; font-size: 13px; margin: 0 0 12px; }
    .company-name mat-icon { font-size: 15px; width: 15px; height: 15px; }

    .info-row { display: flex; gap: 16px; margin-bottom: 10px; }
    .info-row span { display: flex; align-items: center; gap: 3px; font-size: 12px; color: #888; }
    .info-row mat-icon { font-size: 14px; width: 14px; height: 14px; }

    .stipend-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .stipend { font-size: 14px; font-weight: 600; color: #667eea; }
    .openings { font-size: 12px; color: #999; background: #f5f5f5; padding: 3px 8px; border-radius: 8px; }

    .eligibility-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
    .eligibility-chip { display: flex; align-items: center; gap: 3px; font-size: 11px; color: #555; background: #f8f9ff; padding: 4px 8px; border-radius: 8px; border: 1px solid #e0e4ff; }
    .eligibility-chip mat-icon { font-size: 13px; width: 13px; height: 13px; color: #667eea; }

    .skills-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 16px; }
    .skill-chip { font-size: 11px !important; height: 24px !important; background: #f0f2ff !important; color: #667eea !important; }
    .more-skills { font-size: 12px; color: #999; }

    .card-actions { display: flex; gap: 8px; }
    .card-actions button { flex: 1; border-radius: 10px !important; font-size: 13px !important; }

    .empty-state { text-align: center; padding: 60px; color: #999; }
    .empty-state mat-icon { font-size: 64px; width: 64px; height: 64px; display: block; margin: 0 auto 16px; }
    .empty-state h3 { font-size: 20px; color: #555; margin: 0 0 8px; }

    @media (max-width: 600px) {
      .internships-grid { grid-template-columns: 1fr; }
      .page-header { flex-direction: column; }
    }
  `]
})
export class InternshipListComponent implements OnInit {
  private internshipService = inject(InternshipService);
  private appService = inject(ApplicationService);
  private notify = inject(NotificationService);

  loading = signal(true);
  internships = signal<Internship[]>([]);
  searchQuery = signal('');

  // Hide expired internships automatically
  activeInternships = computed(() => {
    return this.internships().filter(i => {
      const daysLeft = this.getDaysLeft(i.deadline);
      return daysLeft >= 0;
    });
  });

  // Client-side real-time filter & search
  displayedInternships = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const list = this.activeInternships();
    if (!query) return list;
    return list.filter(i =>
      i.title.toLowerCase().includes(query) ||
      i.description.toLowerCase().includes(query) ||
      (i.requiredSkills && i.requiredSkills.some(s => s.toLowerCase().includes(query)))
    );
  });

  getDaysLeft(deadline: string): number {
    const diff = new Date(deadline).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  ngOnInit(): void {
    this.loadInternships();
  }

  private loadInternships(): void {
    this.loading.set(true);
    this.internshipService.getEligibleInternships().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.internships.set(res.data.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value || '');
  }

  clearFilters(): void {
    this.searchQuery.set('');
  }

  quickApply(internship: Internship): void {
    this.appService.applyForInternship(internship.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(`Successfully applied to ${internship.title}!`);
        }
      },
    });
  }
}
