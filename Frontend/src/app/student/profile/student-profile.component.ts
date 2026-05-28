import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { ProfileService } from '../../services/profile.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { StudentProfile } from '../../models/student.model';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressBarModule, MatDividerModule, LoadingSpinnerComponent
  ],
  template: `
    <div class="profile-page">
      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="profile-header" *ngIf="!loading()">
        <div class="avatar-section">
          <div class="avatar-wrap">
            <div class="avatar-placeholder">
              {{ initials() }}
            </div>
          </div>
          <div class="profile-meta">
            <h2>{{ profile()?.name }}</h2>
            <p>{{ profile()?.college }}</p>
            <p class="dept">CGPA: {{ profile()?.cgpa || 'N/A' }} | Backlogs: {{ profile()?.backlogCount || 0 }}</p>
          </div>
        </div>
        <div class="completion-section">
          <div class="completion-label">
            <span>Profile Completion</span>
            <strong>{{ completionPercentage() }}%</strong>
          </div>
          <mat-progress-bar mode="determinate" [value]="completionPercentage()" class="completion-bar"></mat-progress-bar>
        </div>
      </div>

      <div class="profile-grid" *ngIf="!loading()">
        <!-- Personal Info -->
        <mat-card class="profile-card">
          <mat-card-header>
            <div class="card-header-icon"><mat-icon>person</mat-icon></div>
            <mat-card-title>Academic Profile</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="profileForm" (ngSubmit)="onSave()" class="profile-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Full Name</mat-label>
                <input matInput formControlName="name" id="profile-name">
                <mat-icon matPrefix>person</mat-icon>
                <mat-error>Name is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>College / University</mat-label>
                <input matInput formControlName="college" id="profile-college">
                <mat-icon matPrefix>school</mat-icon>
                <mat-error>College is required</mat-error>
              </mat-form-field>

              <div class="form-row-2">
                <mat-form-field appearance="outline">
                  <mat-label>CGPA</mat-label>
                  <input matInput type="number" formControlName="cgpa" min="0" max="10" step="0.01" id="profile-cgpa">
                  <mat-icon matPrefix>grade</mat-icon>
                  <mat-error *ngIf="profileForm.get('cgpa')?.hasError('required')">Required</mat-error>
                  <mat-error *ngIf="profileForm.get('cgpa')?.hasError('max')">Max is 10</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Backlogs Count</mat-label>
                  <input matInput type="number" formControlName="backlogCount" min="0" id="profile-backlogs">
                  <mat-icon matPrefix>warning</mat-icon>
                  <mat-error *ngIf="profileForm.get('backlogCount')?.hasError('required')">Required</mat-error>
                </mat-form-field>
              </div>

              <!-- Skills chips -->
              <div class="skills-section">
                <label class="skills-label">Skills</label>
                <mat-chip-grid #chipGrid>
                  <mat-chip-row *ngFor="let skill of skills" (removed)="removeSkill(skill)">
                    {{ skill }}
                    <button matChipRemove><mat-icon>cancel</mat-icon></button>
                  </mat-chip-row>
                  <input placeholder="Add skill..."
                         [matChipInputFor]="chipGrid"
                         [matChipInputSeparatorKeyCodes]="separatorKeys"
                         (matChipInputTokenEnd)="addSkill($event)">
                </mat-chip-grid>
              </div>

              <button mat-flat-button color="primary" type="submit"
                      class="save-btn" [disabled]="saving() || profileForm.invalid" id="save-profile-btn">
                <mat-icon>save</mat-icon>
                {{ saving() ? 'Saving...' : 'Save Profile' }}
              </button>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- Document Uploads -->
        <div class="documents-col">
          <!-- Resume Upload -->
          <mat-card class="profile-card document-card">
            <mat-card-header>
              <div class="card-header-icon resume-icon"><mat-icon>description</mat-icon></div>
              <mat-card-title>Resume / CV</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="document-area" *ngIf="!profile()?.resumePath">
                <div class="upload-zone" (dragover)="$event.preventDefault()" (drop)="onResumeDrop($event)">
                  <mat-icon>cloud_upload</mat-icon>
                  <p>Drag & drop resume here or</p>
                  <label for="resume-input" class="upload-label">
                    <mat-icon>attach_file</mat-icon> Browse File
                  </label>
                  <input type="file" id="resume-input" accept=".pdf,.doc,.docx" (change)="onResumeChange($event)" hidden>
                  <p class="file-hint">PDF, DOC up to 5MB</p>
                </div>
              </div>
              <div class="document-preview" *ngIf="profile()?.resumePath">
                <div class="document-file">
                  <mat-icon>picture_as_pdf</mat-icon>
                  <div class="file-info">
                    <p class="file-name">Resume / CV</p>
                    <a [href]="getDownloadUrl(profile()?.resumePath)" target="_blank" class="view-link">View Uploaded Resume</a>
                  </div>
                </div>
                <label for="resume-replace" class="replace-btn">
                  <mat-icon>refresh</mat-icon> Replace
                </label>
                <input type="file" id="resume-replace" accept=".pdf,.doc,.docx" (change)="onResumeChange($event)" hidden>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Academic Marks Document Upload -->
          <mat-card class="profile-card document-card">
            <mat-card-header>
              <div class="card-header-icon marks-icon"><mat-icon>workspace_premium</mat-icon></div>
              <mat-card-title>Academic Documents</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="document-area" *ngIf="!profile()?.academicDocumentPath">
                <div class="upload-zone" (dragover)="$event.preventDefault()" (drop)="onDocDrop($event)">
                  <mat-icon>cloud_upload</mat-icon>
                  <p>Drag & drop academic documents or</p>
                  <label for="doc-input" class="upload-label">
                    <mat-icon>attach_file</mat-icon> Browse File
                  </label>
                  <input type="file" id="doc-input" accept=".pdf,.doc,.docx" (change)="onDocChange($event)" hidden>
                  <p class="file-hint">PDF, DOC up to 5MB</p>
                </div>
              </div>
              <div class="document-preview" *ngIf="profile()?.academicDocumentPath">
                <div class="document-file">
                  <mat-icon>folder_zip</mat-icon>
                  <div class="file-info">
                    <p class="file-name">Marksheet / Transcripts</p>
                    <a [href]="getDownloadUrl(profile()?.academicDocumentPath)" target="_blank" class="view-link">View Academic Sheet</a>
                  </div>
                </div>
                <label for="doc-replace" class="replace-btn">
                  <mat-icon>refresh</mat-icon> Replace
                </label>
                <input type="file" id="doc-replace" accept=".pdf,.doc,.docx" (change)="onDocChange($event)" hidden>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page { max-width: 1100px; margin: 0 auto; }

    .profile-header {
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 20px; padding: 28px; margin-bottom: 24px;
      display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap;
      box-shadow: 0 8px 32px rgba(102,126,234,0.3);
    }
    .avatar-section { display: flex; align-items: center; gap: 20px; }
    .avatar-wrap { position: relative; width: 80px; height: 80px; }
    .avatar-placeholder {
      width: 80px; height: 80px; border-radius: 50%;
      border: 3px solid rgba(255,255,255,0.5);
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 28px; font-weight: 700; color: white;
    }
    .profile-meta h2 { color: white; font-size: 22px; font-weight: 700; margin: 0 0 4px; }
    .profile-meta p { color: rgba(255,255,255,0.8); margin: 0; font-size: 14px; }
    .profile-meta .dept { font-size: 12px; color: rgba(255,255,255,0.6); margin-top: 4px; }
    .completion-section { min-width: 200px; }
    .completion-label { display: flex; justify-content: space-between; color: white; font-size: 14px; margin-bottom: 8px; }
    .completion-bar { border-radius: 10px !important; height: 8px !important; background: rgba(255,255,255,0.2) !important; }

    .profile-grid { display: grid; grid-template-columns: 3fr 2fr; gap: 24px; }
    .profile-card { border-radius: 20px !important; box-shadow: 0 2px 12px rgba(0,0,0,0.06) !important; margin-bottom: 24px; }
    mat-card-header { padding: 20px 20px 0 !important; display: flex !important; align-items: center !important; gap: 12px !important; }
    .card-header-icon { width: 40px; height: 40px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .card-header-icon mat-icon { color: #667eea; }
    .resume-icon { background: linear-gradient(135deg, #43e97b22, #38f9d722) !important; }
    .resume-icon mat-icon { color: #43e97b !important; }
    .marks-icon { background: linear-gradient(135deg, #00d2ff22, #0066ff22) !important; }
    .marks-icon mat-icon { color: #0066ff !important; }
    mat-card-content { padding: 20px !important; }

    .profile-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    .skills-section { margin: 8px 0; }
    .skills-label { font-size: 12px; color: #666; display: block; margin-bottom: 8px; }

    .save-btn { height: 44px !important; border-radius: 12px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; margin-top: 8px; }

    .documents-col { display: flex; flex-direction: column; }
    .upload-zone {
      border: 2px dashed #d0d0d0; border-radius: 16px;
      padding: 24px; text-align: center; transition: all 0.2s;
      cursor: pointer;
    }
    .upload-zone:hover { border-color: #667eea; background: #667eea08; }
    .upload-zone mat-icon { font-size: 40px; width: 40px; height: 40px; color: #667eea; display: block; margin: 0 auto 8px; }
    .upload-zone p { color: #666; margin: 0 0 8px; font-size: 13px; }
    .upload-label { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 6px 12px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 500; }
    .file-hint { font-size: 11px; color: #999; margin-top: 6px !important; }

    .document-preview { display: flex; align-items: center; justify-content: space-between; padding: 12px; background: #f8f9ff; border-radius: 12px; gap: 12px; }
    .document-file { display: flex; align-items: center; gap: 10px; }
    .document-file mat-icon { font-size: 32px; width: 32px; height: 32px; color: #e94560; }
    .file-info { display: flex; flex-direction: column; }
    .file-name { font-weight: 600; margin: 0; font-size: 13px; }
    .view-link { color: #667eea; font-size: 11px; text-decoration: none; font-weight: 500; }
    .replace-btn { display: inline-flex; align-items: center; gap: 4px; color: #667eea; cursor: pointer; font-size: 12px; padding: 4px 10px; border-radius: 6px; border: 1px solid #667eea44; }

    @media (max-width: 900px) { .profile-grid { grid-template-columns: 1fr; } }
    @media (max-width: 600px) { .form-row-2 { grid-template-columns: 1fr; } }
  `]
})
export class StudentProfileComponent implements OnInit {
  private profileService = inject(ProfileService);
  private notify = inject(NotificationService);
  private fb = inject(FormBuilder);

  loading = signal(true);
  saving = signal(false);
  profile = signal<StudentProfile | null>(null);
  skills: string[] = [];
  separatorKeys = [ENTER, COMMA];

  profileForm = this.fb.group({
    name: ['', Validators.required],
    college: ['', Validators.required],
    cgpa: [null as number | null, [Validators.required, Validators.min(0), Validators.max(10)]],
    backlogCount: [0, [Validators.required, Validators.min(0)]],
  });

  completionPercentage = computed(() => {
    const p = this.profile();
    if (!p) return 0;
    let score = 0;
    if (p.name) score += 20;
    if (p.college) score += 20;
    if (p.cgpa !== undefined && p.cgpa !== null) score += 20;
    if (p.skills && p.skills.length > 0) score += 20;
    if (p.resumePath) score += 10;
    if (p.academicDocumentPath) score += 10;
    return score;
  });

  initials() {
    const p = this.profile();
    if (!p || !p.name) return 'U';
    return p.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile() {
    this.profileService.getMyProfile().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.profile.set(res.data);
          this.skills = [...(res.data.skills || [])];
          this.profileForm.patchValue({
            name: res.data.name,
            college: res.data.college,
            cgpa: res.data.cgpa,
            backlogCount: res.data.backlogCount,
          });
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addSkill(event: MatChipInputEvent): void {
    const val = (event.value || '').trim();
    if (val && !this.skills.includes(val)) this.skills.push(val);
    event.chipInput!.clear();
  }

  removeSkill(skill: string): void {
    this.skills = this.skills.filter(s => s !== skill);
  }

  onSave(): void {
    if (this.profileForm.invalid) return;
    this.saving.set(true);
    const formVal = this.profileForm.value;
    this.profileService.updateProfile({
      name: formVal.name!,
      college: formVal.college!,
      cgpa: Number(formVal.cgpa),
      backlogCount: Number(formVal.backlogCount),
      skills: this.skills,
    }).subscribe({
      next: (res) => {
        if (res.success) {
          this.profile.set(res.data);
          this.notify.success('Profile updated successfully!');
        }
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  onResumeChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { this.notify.error('File must be under 5MB.'); return; }
    this.profileService.uploadResume(file).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.profile.update(p => p ? { ...p, resumePath: res.data.filePath } : p);
          this.notify.success('Resume uploaded successfully!');
        }
      },
    });
  }

  onResumeDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.onResumeChange({ target: { files: [file] } } as unknown as Event);
  }

  onDocChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { this.notify.error('File must be under 5MB.'); return; }
    this.profileService.uploadAcademicDocument(file).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.profile.update(p => p ? { ...p, academicDocumentPath: res.data.filePath } : p);
          this.notify.success('Academic document uploaded!');
        }
      },
    });
  }

  onDocDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.onDocChange({ target: { files: [file] } } as unknown as Event);
  }

  getDownloadUrl(path: string | undefined): string {
    if (!path) return '#';
    return `http://localhost:5000/${path}`;
  }
}
