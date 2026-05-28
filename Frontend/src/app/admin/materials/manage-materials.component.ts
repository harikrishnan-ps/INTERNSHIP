import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRadioModule } from '@angular/material/radio';
import { MaterialService } from '../../services/material-feedback.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { Material } from '../../models/shared.model';

@Component({
  selector: 'app-manage-materials',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSelectModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule, MatRadioModule
  ],
  template: `
    <div class="manage-materials">
      <div class="page-header">
        <div>
          <h1>Manage Study Materials</h1>
          <p>Upload study guides, links, and training resources for students.</p>
        </div>
        <button mat-flat-button color="primary" (click)="toggleForm()" class="add-btn" id="upload-material-btn">
          <mat-icon>{{ showForm() ? 'remove' : 'add' }}</mat-icon> {{ showForm() ? 'Close Panel' : 'Add Material' }}
        </button>
      </div>

      <!-- Upload Form -->
      <mat-card class="upload-card" *ngIf="showForm()">
        <mat-card-content>
          <h2><mat-icon>library_add</mat-icon> Add New Resource</h2>
          <form [formGroup]="uploadForm" (ngSubmit)="onSubmit()" class="upload-form">
            
            <div class="type-selector">
              <label class="radio-label">Resource Type:</label>
              <mat-radio-group formControlName="resourceType">
                <mat-radio-button value="file" color="primary">Upload Document File (PDF)</mat-radio-button>
                <mat-radio-button value="link" color="primary">Add Web Link (URL)</mat-radio-button>
              </mat-radio-group>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Resource Title</mat-label>
              <input matInput formControlName="title" id="material-title-input" placeholder="e.g. Angular Basics & Interview Guide">
              <mat-error>Title is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Short Description</mat-label>
              <textarea matInput formControlName="description" rows="3" placeholder="Brief outline of this resource..."></textarea>
              <mat-error>Description is required</mat-error>
            </mat-form-field>

            <!-- File picker -->
            <div class="file-picker" *ngIf="uploadForm.get('resourceType')?.value === 'file'">
              <div class="drop-zone" (dragover)="$event.preventDefault()" (drop)="onDrop($event)" (click)="fileInput.click()">
                <mat-icon>cloud_upload</mat-icon>
                <span *ngIf="!selectedFile()">Click or drag PDF document to attach</span>
                <span *ngIf="selectedFile()" class="file-name"><mat-icon>check_circle</mat-icon> {{ selectedFile()?.name }}</span>
              </div>
              <input type="file" #fileInput (change)="onFileSelect($event)" accept=".pdf,.doc,.docx" hidden id="material-file-input">
            </div>

            <!-- External Link input -->
            <mat-form-field appearance="outline" class="full-width" *ngIf="uploadForm.get('resourceType')?.value === 'link'">
              <mat-label>External Web URL</mat-label>
              <input matInput formControlName="linkUrl" placeholder="https://example.com/guide">
              <mat-icon matPrefix>link</mat-icon>
              <mat-error>Please enter a valid URL starting with http:// or https://</mat-error>
            </mat-form-field>

            <div class="form-actions">
              <button mat-stroked-button type="button" (click)="showForm.set(false)">Cancel</button>
              <button mat-flat-button color="primary" type="submit"
                      [disabled]="uploadForm.invalid || uploading() || (uploadForm.value.resourceType === 'file' && !selectedFile())" id="confirm-upload-btn">
                <mat-icon>cloud_done</mat-icon> {{ uploading() ? 'Saving Resource...' : 'Save Resource' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Materials Grid -->
      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <div class="materials-grid" *ngIf="!loading()">
        <mat-card class="material-card" *ngFor="let m of materials()" id="admin-material-{{ m.id }}">
          <mat-card-content>
            <div class="material-icon-area" [ngClass]="m.linkUrl ? 'type-link' : 'type-pdf'">
              <mat-icon>{{ m.linkUrl ? 'link' : 'picture_as_pdf' }}</mat-icon>
            </div>
            <div class="material-body">
              <h3>{{ m.title }}</h3>
              <p class="desc">{{ m.description }}</p>
              <div class="meta-row">
                <span class="category-tag">{{ m.linkUrl ? 'Web Link' : 'Reference Document' }}</span>
                <span class="date">{{ m.createdAt | date:'mediumDate' }}</span>
              </div>
            </div>
            <div class="material-actions">
              <a [href]="getMaterialUrl(m)" target="_blank" mat-icon-button [matTooltip]="'Open / Download'" id="open-material-{{ m.id }}">
                <mat-icon>open_in_new</mat-icon>
              </a>
              <button mat-icon-button color="warn" (click)="deleteMaterial(m)" [matTooltip]="'Delete'" id="delete-material-{{ m.id }}">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="empty-state" *ngIf="!loading() && materials().length === 0">
        <mat-icon>menu_book</mat-icon>
        <p>No materials uploaded yet. Click Add Material to begin.</p>
      </div>
    </div>
  `,
  styles: [`
    .manage-materials { max-width: 1100px; margin: 0 auto; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 16px; flex-wrap: wrap; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }
    .add-btn { border-radius: 12px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; }
    .upload-card { border-radius: 20px !important; margin-bottom: 24px; border: 2px solid #667eea44 !important; }
    mat-card-content { padding: 24px !important; }
    .upload-card h2 { font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px; margin: 0 0 20px; color: #1a1a2e; }
    .upload-card h2 mat-icon { color: #667eea; }
    .upload-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .type-selector { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
    .radio-label { font-size: 13px; color: #666; font-weight: 500; }
    .drop-zone { border: 2px dashed #d0d0d0; border-radius: 12px; padding: 28px; text-align: center; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px; }
    .drop-zone:hover { border-color: #667eea; background: #667eea08; }
    .drop-zone mat-icon { color: #667eea; }
    .file-name { color: #2e7d32; font-weight: 500; display: inline-flex; align-items: center; gap: 4px; }
    .file-name mat-icon { color: #2e7d32; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .form-actions button { border-radius: 10px !important; }
    .center-spinner { display: flex; justify-content: center; padding: 60px; }
    .materials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
    .material-card { border-radius: 16px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .material-card:hover { transform: translateY(-2px) !important; box-shadow: 0 6px 20px rgba(0,0,0,0.08) !important; }
    .material-card mat-card-content { padding: 16px !important; display: flex; gap: 12px; align-items: center; }
    .material-icon-area { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .material-icon-area mat-icon { font-size: 24px; width: 24px; height: 24px; color: white; }
    .type-pdf { background: linear-gradient(135deg, #e94560, #c1121f); }
    .type-link { background: linear-gradient(135deg, #00897b, #004d40); }
    .material-body { flex: 1; min-width: 0; }
    .material-body h3 { font-size: 14px; font-weight: 600; margin: 0 0 4px; color: #1a1a2e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .desc { font-size: 12px; color: #666; margin: 0 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta-row { display: flex; align-items: center; justify-content: space-between; }
    .category-tag { font-size: 11px; background: #f0f2ff; color: #667eea; padding: 2px 8px; border-radius: 8px; }
    .date { font-size: 11px; color: #999; }
    .material-actions { display: flex; gap: 4px; flex-shrink: 0; }
    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }
  `]
})
export class ManageMaterialsComponent implements OnInit {
  private materialService = inject(MaterialService);
  private notify = inject(NotificationService);
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);

  loading = signal(true);
  uploading = signal(false);
  showForm = signal(false);
  materials = signal<Material[]>([]);
  selectedFile = signal<File | null>(null);

  uploadForm = this.fb.group({
    resourceType: ['file', Validators.required],
    title: ['', Validators.required],
    description: ['', Validators.required],
    linkUrl: [''],
  });

  ngOnInit(): void {
    this.load();
    this.uploadForm.get('resourceType')?.valueChanges.subscribe(type => {
      const linkControl = this.uploadForm.get('linkUrl');
      if (type === 'link') {
        linkControl?.setValidators([Validators.required, Validators.pattern(/https?:\/\/.+/)]);
      } else {
        linkControl?.clearValidators();
      }
      linkControl?.updateValueAndValidity();
    });
  }

  load(): void {
    this.loading.set(true);
    this.materialService.getMaterials().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.materials.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleForm(): void {
    this.showForm.set(!this.showForm());
    if (this.showForm()) {
      this.selectedFile.set(null);
      this.uploadForm.reset({ resourceType: 'file' });
    }
  }

  onFileSelect(e: Event): void {
    this.selectedFile.set((e.target as HTMLInputElement).files?.[0] || null);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.selectedFile.set(e.dataTransfer?.files[0] || null);
  }

  onSubmit(): void {
    if (this.uploadForm.invalid) return;
    const fv = this.uploadForm.value;
    this.uploading.set(true);

    if (fv.resourceType === 'link') {
      this.materialService.addExternalLink(fv.title!, fv.description!, fv.linkUrl!).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success('External resource link added successfully!');
            this.showForm.set(false);
            this.load();
          }
          this.uploading.set(false);
        },
        error: () => this.uploading.set(false)
      });
    } else if (fv.resourceType === 'file' && this.selectedFile()) {
      this.materialService.uploadMaterial(fv.title!, fv.description!, this.selectedFile()!).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success('Document resource file uploaded successfully!');
            this.showForm.set(false);
            this.load();
          }
          this.uploading.set(false);
        },
        error: () => this.uploading.set(false)
      });
    }
  }

  deleteMaterial(m: Material): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Resource', message: `Are you sure you want to delete the resource "${m.title}"?`, type: 'danger', confirmLabel: 'Delete Resource' }
    });
    ref.afterClosed().subscribe(c => {
      if (!c) return;
      this.materialService.deleteMaterial(m.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success('Resource deleted successfully.');
            this.load();
          }
        }
      });
    });
  }

  getMaterialUrl(m: Material): string {
    if (m.linkUrl) return m.linkUrl;
    return `http://localhost:5000/api/materials/${m.id}/download`;
  }
}
