import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { InternshipService } from '../../services/internship.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { Internship, CreateInternshipRequest } from '../../models/internship.model';

@Component({
  selector: 'app-manage-internships',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatChipsModule,
    MatDialogModule, MatProgressSpinnerModule, MatPaginatorModule, MatTooltipModule
  ],
  template: `
    <div class="manage-internships">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>Manage Internships</h1>
          <p>Create, edit, and manage all internship listings.</p>
        </div>
        <button mat-flat-button color="primary" (click)="openForm()" class="add-btn" id="add-internship-btn">
          <mat-icon>add</mat-icon> Create Internship
        </button>
      </div>

      <!-- Internship Form Panel -->
      <mat-card class="form-panel" *ngIf="showForm()">
        <mat-card-content>
          <div class="form-panel-header">
            <h2><mat-icon>{{ editingId() ? 'edit' : 'add_circle' }}</mat-icon> {{ editingId() ? 'Edit' : 'New' }} Internship</h2>
            <button mat-icon-button (click)="closeForm()" id="close-form-btn"><mat-icon>close</mat-icon></button>
          </div>

          <form [formGroup]="internshipForm" (ngSubmit)="onSave()" class="internship-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Internship Title</mat-label>
              <input matInput formControlName="title" id="internship-title-input" placeholder="e.g. Frontend Developer Intern">
              <mat-error>Title is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="4" placeholder="Build responsive UI with Angular..."></textarea>
              <mat-error>Description is required</mat-error>
            </mat-form-field>

            <div class="form-row-3">
              <mat-form-field appearance="outline">
                <mat-label>Min CGPA Required</mat-label>
                <input matInput type="number" formControlName="minimumCgpa" step="0.1" max="10" min="0">
                <mat-icon matPrefix>school</mat-icon>
                <mat-error>Required (0 to 10)</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Max Backlogs Limit</mat-label>
                <input matInput type="number" formControlName="maximumBacklogs" min="0">
                <mat-icon matPrefix>warning</mat-icon>
                <mat-error>Required (>= 0)</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Total Openings</mat-label>
                <input matInput type="number" formControlName="openings" min="1">
                <mat-icon matPrefix>group</mat-icon>
                <mat-error>Required (>= 1)</mat-error>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Deadline Date & Time</mat-label>
              <input matInput type="datetime-local" formControlName="deadline">
              <mat-icon matSuffix>event</mat-icon>
              <mat-error>Deadline is required</mat-error>
            </mat-form-field>

            <!-- Skills chips -->
            <div class="chips-section">
              <label class="chip-label">Required Skills</label>
              <mat-chip-grid #skillsGrid>
                <mat-chip-row *ngFor="let s of formSkills" (removed)="removeFormSkill(s)">
                  {{ s }}
                  <button matChipRemove><mat-icon>cancel</mat-icon></button>
                </mat-chip-row>
                <input placeholder="Add skill..."
                       [matChipInputFor]="skillsGrid"
                       [matChipInputSeparatorKeyCodes]="sepKeys"
                       (matChipInputTokenEnd)="addFormSkill($event)">
              </mat-chip-grid>
            </div>

            <div class="form-actions">
              <button mat-stroked-button type="button" (click)="closeForm()">Cancel</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="internshipForm.invalid || formSkills.length === 0 || saving()" id="save-internship-btn">
                <mat-icon>{{ editingId() ? 'save' : 'add' }}</mat-icon>
                {{ saving() ? 'Saving...' : (editingId() ? 'Update Listing' : 'Create Listing') }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- List -->
      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <div class="internships-list" *ngIf="!loading()">
        <mat-card class="internship-row" *ngFor="let internship of displayedInternships()" id="internship-row-{{ internship.id }}">
          <mat-card-content>
            <div class="row-content">
              <div class="row-icon"><mat-icon>work_outline</mat-icon></div>
              <div class="row-info">
                <h3>{{ internship.title }}</h3>
                <p class="desc-preview">{{ internship.description | slice:0:150 }}{{ internship.description.length > 150 ? '...' : '' }}</p>
                <div class="row-meta">
                  <span><mat-icon>people</mat-icon>{{ internship.applicationCount || 0 }} applicants</span>
                  <span><mat-icon>group</mat-icon>{{ internship.openings }} openings</span>
                  <span><mat-icon>school</mat-icon>Min CGPA: {{ internship.minimumCgpa }}</span>
                  <span><mat-icon>warning</mat-icon>Max Backlogs: {{ internship.maximumBacklogs }}</span>
                  <span><mat-icon>schedule</mat-icon>Closes: {{ internship.deadline | date:'mediumDate' }}</span>
                  <span class="status-badge" [ngClass]="'status-' + internship.status.toLowerCase()">{{ internship.status }}</span>
                </div>
              </div>
              <div class="row-actions">
                <button mat-icon-button color="primary" (click)="editInternship(internship)" [matTooltip]="'Edit'" id="edit-internship-{{ internship.id }}">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="deleteInternship(internship)" [matTooltip]="'Delete'" id="delete-internship-{{ internship.id }}">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <div class="empty-state" *ngIf="displayedInternships().length === 0">
          <mat-icon>work_off</mat-icon>
          <p>No internships yet. Create your first one!</p>
        </div>
      </div>

      <mat-paginator *ngIf="total() > pageSize()" [length]="total()" [pageSize]="pageSize()"
        (page)="onPage($event)" aria-label="Internship pagination"></mat-paginator>
    </div>
  `,
  styles: [`
    .manage-internships { max-width: 1100px; margin: 0 auto; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; gap: 16px; flex-wrap: wrap; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }
    .add-btn { border-radius: 12px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; }
    .form-panel { border-radius: 20px !important; margin-bottom: 24px; border: 2px solid #667eea44 !important; box-shadow: 0 8px 32px rgba(102,126,234,0.15) !important; }
    mat-card-content { padding: 24px !important; }
    .form-panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
    .form-panel-header h2 { font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px; margin: 0; color: #1a1a2e; }
    .form-panel-header h2 mat-icon { color: #667eea; }
    .internship-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .form-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .chips-section { margin: 8px 0; }
    .chip-label { font-size: 12px; color: #666; display: block; margin-bottom: 8px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .form-actions button { border-radius: 10px !important; }

    .center-spinner { display: flex; justify-content: center; padding: 60px; }
    .internships-list { display: flex; flex-direction: column; gap: 12px; }
    .internship-row { border-radius: 14px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .internship-row:hover { border-color: #667eea33 !important; box-shadow: 0 4px 16px rgba(102,126,234,0.1) !important; }
    .internship-row mat-card-content { padding: 16px !important; }
    .row-content { display: flex; align-items: center; gap: 16px; }
    .row-icon { width: 44px; height: 44px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .row-icon mat-icon { color: #667eea; }
    .row-info { flex: 1; min-width: 0; }
    .row-info h3 { font-size: 15px; font-weight: 600; margin: 0 0 6px; color: #1a1a2e; }
    .desc-preview { font-size: 13px; color: #666; margin: 0 0 8px; line-height: 1.4; }
    .row-meta { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .row-meta span { display: flex; align-items: center; gap: 3px; font-size: 12px; color: #888; }
    .row-meta mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .status-badge { padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }
    .status-active { background: #e8f5e9; color: #1b5e20; }
    .status-expired { background: #ffebee; color: #c62828; }
    .status-closed { background: #f5f5f5; color: #666; }
    .row-actions { display: flex; gap: 4px; flex-shrink: 0; }

    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }

    @media (max-width: 768px) { .form-row-3 { grid-template-columns: 1fr; } }
  `]
})
export class ManageInternshipsComponent implements OnInit {
  private internshipService = inject(InternshipService);
  private notify = inject(NotificationService);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);

  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);
  editingId = signal<number | null>(null);
  internships = signal<Internship[]>([]);
  total = signal(0);
  formSkills: string[] = [];
  sepKeys = [ENTER, COMMA];
  currentPage = signal(0);
  pageSize = signal(10);

  displayedInternships = computed(() => {
    const list = this.internships();
    const start = this.currentPage() * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  internshipForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    minimumCgpa: [7.0, [Validators.required, Validators.min(0), Validators.max(10)]],
    maximumBacklogs: [0, [Validators.required, Validators.min(0)]],
    openings: [1, [Validators.required, Validators.min(1)]],
    deadline: ['', Validators.required]
  });

  ngOnInit(): void { this.loadInternships(); }

  loadInternships(): void {
    this.loading.set(true);
    this.internshipService.getInternships().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.internships.set(res.data.data);
          this.total.set(res.data.total);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openForm(): void {
    this.showForm.set(true);
    this.editingId.set(null);
    this.internshipForm.reset({
      minimumCgpa: 7.0,
      maximumBacklogs: 0,
      openings: 1
    });
    this.formSkills = [];
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  editInternship(i: Internship): void {
    this.editingId.set(i.id);
    this.showForm.set(true);
    this.formSkills = [...(i.requiredSkills || [])];
    this.internshipForm.patchValue({
      title: i.title,
      description: i.description,
      minimumCgpa: i.minimumCgpa,
      maximumBacklogs: i.maximumBacklogs,
      openings: i.openings,
      deadline: i.deadline ? i.deadline.substring(0, 16) : ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  addFormSkill(e: MatChipInputEvent): void {
    const v = e.value.trim();
    if (v && !this.formSkills.includes(v)) this.formSkills.push(v);
    e.chipInput!.clear();
  }

  removeFormSkill(s: string): void {
    this.formSkills = this.formSkills.filter(x => x !== s);
  }

  onSave(): void {
    if (this.internshipForm.invalid) return;
    this.saving.set(true);
    const formVal = this.internshipForm.value;

    const data: CreateInternshipRequest = {
      title: formVal.title!,
      description: formVal.description!,
      minimumCgpa: Number(formVal.minimumCgpa),
      maximumBacklogs: Number(formVal.maximumBacklogs),
      openings: Number(formVal.openings),
      deadline: formVal.deadline ? new Date(formVal.deadline).toISOString() : new Date().toISOString(),
      requiredSkills: this.formSkills
    };

    const obs = this.editingId()
      ? this.internshipService.updateInternship(String(this.editingId()!), data)
      : this.internshipService.createInternship(data);

    obs.subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(this.editingId() ? 'Internship listing updated!' : 'Internship listing created successfully!');
          this.closeForm();
          this.loadInternships();
        }
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  deleteInternship(i: Internship): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Internship',
        message: `Are you sure you want to delete the listing "${i.title}"? This will delete all applicants' submissions as well.`,
        type: 'danger',
        confirmLabel: 'Delete Listing'
      }
    });
    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.internshipService.deleteInternship(String(i.id)).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success('Internship listing deleted.');
            this.loadInternships();
          }
        }
      });
    });
  }

  onPage(e: PageEvent): void {
    this.currentPage.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
  }
}
