import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatSidenavModule, MatToolbarModule, MatListModule,
    MatIconModule, MatButtonModule, MatMenuModule,
    MatBadgeModule, MatTooltipModule, MatDividerModule
  ],
  template: `
    <mat-sidenav-container class="shell-container">
      <!-- Sidebar -->
      <mat-sidenav
        #sidenav
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        class="app-sidenav"
        fixedInViewport>
        <div class="sidenav-header">
          <div class="logo-area">
            <div class="logo-icon">
              <mat-icon>school</mat-icon>
            </div>
            <div class="logo-text">
              <span class="logo-title">InternHub</span>
              <span class="logo-subtitle">{{ auth.isAdmin() ? 'Admin Portal' : 'Student Portal' }}</span>
            </div>
          </div>
        </div>

        <mat-divider></mat-divider>

        <nav class="sidenav-nav">
          <mat-nav-list>
            <a mat-list-item
               *ngFor="let item of currentNavItems()"
               [routerLink]="item.route"
               routerLinkActive="active-link"
               [routerLinkActiveOptions]="{exact: item.route.endsWith('dashboard')}"
               (click)="isMobile() && sidenav.close()">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          </mat-nav-list>
        </nav>

        <mat-divider></mat-divider>

        <div class="sidenav-footer">
          <button mat-list-item class="logout-btn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Logout</span>
          </button>
        </div>
      </mat-sidenav>

      <!-- Main content -->
      <mat-sidenav-content class="main-content">
        <!-- Top Toolbar -->
        <mat-toolbar class="app-toolbar" color="primary">
          <button mat-icon-button (click)="sidenav.toggle()" class="menu-btn">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="toolbar-title">{{ pageTitle() }}</span>
          <span class="spacer"></span>

          <button mat-icon-button [matMenuTriggerFor]="profileMenu" class="profile-btn">
            <div class="avatar-circle">
              {{ userInitials() }}
            </div>
          </button>

          <mat-menu #profileMenu="matMenu" class="profile-menu">
            <div class="menu-user-info">
              <div class="menu-avatar">{{ userInitials() }}</div>
              <div>
                <div class="menu-name">{{ auth.currentUser()?.name }}</div>
                <div class="menu-email">{{ auth.currentUser()?.email }}</div>
                <div class="menu-role">{{ auth.isAdmin() ? 'Administrator' : 'Student' }}</div>
              </div>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item [routerLink]="auth.isAdmin() ? '/admin/dashboard' : '/student/profile'">
              <mat-icon>person</mat-icon> My Profile
            </button>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon> Logout
            </button>
          </mat-menu>
        </mat-toolbar>

        <!-- Page Content -->
        <div class="page-content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }

    .app-sidenav {
      width: 260px;
      background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      border-right: none;
      box-shadow: 4px 0 20px rgba(0,0,0,0.3);
    }

    .sidenav-header {
      padding: 24px 20px;
    }

    .logo-area {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-icon {
      width: 44px; height: 44px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
    }
    .logo-icon mat-icon { color: white; font-size: 24px; }

    .logo-title {
      display: block;
      font-size: 18px;
      font-weight: 700;
      color: white;
      letter-spacing: 0.5px;
    }
    .logo-subtitle {
      display: block;
      font-size: 11px;
      color: rgba(255,255,255,0.5);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .sidenav-nav { padding: 12px 0; flex: 1; }

    mat-nav-list a {
      margin: 2px 12px;
      border-radius: 10px;
      color: rgba(255,255,255,0.7) !important;
      transition: all 0.2s ease;
    }
    mat-nav-list a:hover {
      background: rgba(255,255,255,0.08) !important;
      color: white !important;
    }
    mat-nav-list a.active-link {
      background: linear-gradient(135deg, rgba(102,126,234,0.3) 0%, rgba(118,75,162,0.3) 100%) !important;
      color: #a78bfa !important;
      border-left: 3px solid #a78bfa;
    }
    mat-nav-list a mat-icon { color: inherit !important; }

    .sidenav-footer { padding: 12px; }
    .logout-btn {
      width: 100%;
      color: rgba(255,255,255,0.6);
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      border: none;
      background: transparent;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
    }
    .logout-btn:hover { background: rgba(244,67,54,0.15); color: #f44336; }

    .main-content { display: flex; flex-direction: column; }

    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%) !important;
      box-shadow: 0 2px 20px rgba(102,126,234,0.4);
    }
    .toolbar-title { font-size: 18px; font-weight: 600; margin-left: 8px; }
    .spacer { flex: 1; }

    .avatar-circle {
      width: 36px; height: 36px;
      background: rgba(255,255,255,0.2);
      border: 2px solid rgba(255,255,255,0.5);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 14px; color: white;
      cursor: pointer; transition: all 0.2s;
    }
    .avatar-circle:hover { background: rgba(255,255,255,0.3); }

    .menu-user-info {
      display: flex; align-items: center; gap: 12px;
      padding: 16px; min-width: 240px;
    }
    .menu-avatar {
      width: 44px; height: 44px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; color: white; font-size: 16px;
      flex-shrink: 0;
    }
    .menu-name { font-weight: 600; font-size: 14px; }
    .menu-email { font-size: 12px; color: #666; }
    .menu-role {
      font-size: 11px; color: #764ba2;
      font-weight: 600; text-transform: uppercase;
    }

    .page-content { flex: 1; padding: 24px; overflow-y: auto; }

    @media (max-width: 768px) {
      .page-content { padding: 16px; }
    }
  `]
})
export class ShellComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  private breakpoint = inject(BreakpointObserver);

  isMobile = signal(false);
  pageTitle = signal('Dashboard');

  private studentNav: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/student/dashboard' },
    { label: 'My Profile', icon: 'person', route: '/student/profile' },
    { label: 'Browse Internships', icon: 'work_outline', route: '/student/internships' },
    { label: 'My Applications', icon: 'assignment', route: '/student/applications' },
    { label: 'Study Materials', icon: 'menu_book', route: '/student/materials' },
    { label: 'Feedback', icon: 'rate_review', route: '/student/feedback' },
  ];

  private adminNav: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard' },
    { label: 'Manage Internships', icon: 'work', route: '/admin/internships' },
    { label: 'Applications', icon: 'assignment_turned_in', route: '/admin/applications' },
    { label: 'Study Materials', icon: 'menu_book', route: '/admin/materials' },
    { label: 'Feedback', icon: 'rate_review', route: '/admin/feedback' },
    { label: 'Analytics', icon: 'bar_chart', route: '/admin/analytics' },
  ];

  currentNavItems = computed(() =>
    this.auth.isAdmin() ? this.adminNav : this.studentNav
  );

  userInitials = computed(() => {
    const user = this.auth.currentUser();
    if (!user || !user.name) return 'U';
    return user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  });

  constructor() {
    this.breakpoint.observe([Breakpoints.Handset]).subscribe((res) => {
      this.isMobile.set(res.matches);
    });

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        const all = [...this.studentNav, ...this.adminNav];
        const match = all.find((n) =>
          this.router.url.startsWith(n.route)
        );
        this.pageTitle.set(match?.label || 'Portal');
      });
  }

  logout(): void {
    this.auth.logout();
  }
}
