import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MaterialService } from '../../services/material-feedback.service';
import { Material } from '../../models/shared.model';

@Component({
  selector: 'app-student-materials',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatProgressSpinnerModule, MatInputModule, MatFormFieldModule
  ],
  template: `
    <div class="materials-page">
      <div class="page-header">
        <h1>Study Materials</h1>
        <p>Resources uploaded by the admin to help you prepare for internships.</p>
      </div>

      <!-- Search -->
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Search materials by title or description...</mat-label>
        <input matInput [value]="searchQuery()" (input)="onSearch($event)" id="material-search">
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="48"></mat-progress-spinner>
      </div>

      <div class="materials-grid" *ngIf="!loading()">
        <mat-card class="material-card" *ngFor="let m of filteredMaterials()" id="material-{{ m.id }}">
          <mat-card-content>
            <div class="material-icon-area" [ngClass]="m.linkUrl ? 'type-link' : 'type-pdf'">
              <mat-icon>{{ m.linkUrl ? 'link' : 'picture_as_pdf' }}</mat-icon>
            </div>
            <div class="material-info">
              <h3>{{ m.title }}</h3>
              <p class="description">{{ m.description }}</p>
              <div class="material-meta">
                <mat-chip class="category-chip">{{ m.linkUrl ? 'External Link' : 'Reference Document' }}</mat-chip>
                <span class="date">{{ m.createdAt | date:'mediumDate' }}</span>
              </div>
            </div>
            <div class="material-actions">
              <a [href]="getMaterialUrl(m)" target="_blank" mat-flat-button color="primary"
                 class="download-btn" id="download-material-{{ m.id }}">
                <mat-icon>{{ m.linkUrl ? 'open_in_new' : 'download' }}</mat-icon>
                {{ m.linkUrl ? 'Open Link' : 'Download File' }}
              </a>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="empty-state" *ngIf="!loading() && filteredMaterials().length === 0">
        <mat-icon>menu_book</mat-icon>
        <h3>No Materials Found</h3>
        <p>Check back later for study materials uploaded by the admin.</p>
      </div>
    </div>
  `,
  styles: [`
    .materials-page { max-width: 1100px; margin: 0 auto; }
    .page-header { margin-bottom: 20px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }
    .search-field { width: 100%; max-width: 400px; margin-bottom: 20px; }
    .center-spinner { display: flex; justify-content: center; padding: 60px; }
    .materials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .material-card { border-radius: 18px !important; border: 1px solid #f0f0f0 !important; transition: all 0.2s !important; }
    .material-card:hover { transform: translateY(-4px) !important; box-shadow: 0 8px 24px rgba(102,126,234,0.12) !important; }
    mat-card-content { padding: 20px !important; display: flex; flex-direction: column; gap: 12px; }
    .material-icon-area { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
    .material-icon-area mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    .type-pdf { background: linear-gradient(135deg, #e94560, #c1121f); }
    .type-link { background: linear-gradient(135deg, #00897b, #004d40); }
    .material-info h3 { font-size: 15px; font-weight: 600; margin: 0 0 6px; color: #1a1a2e; }
    .description { font-size: 13px; color: #666; margin: 0; line-height: 1.5; }
    .material-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
    .category-chip { background: #f0f2ff !important; color: #667eea !important; font-size: 11px !important; height: 24px !important; }
    .date { font-size: 12px; color: #999; }
    .download-btn { border-radius: 10px !important; font-size: 13px !important; width: 100%; background: linear-gradient(135deg, #667eea, #764ba2) !important; text-decoration: none; }
    .empty-state { text-align: center; padding: 60px; color: #999; }
    .empty-state mat-icon { font-size: 64px; width: 64px; height: 64px; display: block; margin: 0 auto 16px; }
    .empty-state h3 { color: #555; font-size: 20px; margin: 0 0 8px; }
  `]
})
export class StudentMaterialsComponent implements OnInit {
  private materialService = inject(MaterialService);

  loading = signal(true);
  materials = signal<Material[]>([]);
  searchQuery = signal('');

  filteredMaterials = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const list = this.materials();
    if (!q) return list;
    return list.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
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

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value || '');
  }

  getMaterialUrl(m: Material): string {
    if (m.linkUrl) return m.linkUrl;
    return `http://localhost:5000/api/materials/${m.id}/download`;
  }
}
