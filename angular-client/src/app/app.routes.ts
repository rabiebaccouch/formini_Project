import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent), title: 'Formini - E-Learning Platform' },
  { path: 'for-trainers', loadComponent: () => import('./features/for-trainers/for-trainers.component').then(m => m.ForTrainersComponent), title: 'For Trainers - Formini' },
  { path: 'help-center', loadComponent: () => import('./features/help-center/help-center.component').then(m => m.HelpCenterComponent), title: 'Help Center - Formini' },
  { path: 'catalogue', loadComponent: () => import('./features/catalogue/catalogue.component').then(m => m.CatalogueComponent), title: 'Catalogue - Formini' },
  { path: 'trainers/:id', loadComponent: () => import('./features/trainer-profile/trainer-profile.component').then(m => m.TrainerProfileComponent), title: 'Trainer Profile - Formini' },
  { path: 'cours/:slug', loadComponent: () => import('./features/cours-detail/cours-detail.component').then(m => m.CoursDetailComponent) },
  { path: 'verify-certificate/:code', loadComponent: () => import('./features/verify-cert/verify-cert.component').then(m => m.VerifyCertComponent) },
  {
    path: 'auth', canActivate: [guestGuard],
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent), title: 'Sign In - Formini' },
      { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent), title: 'Create Account - Formini' },
      { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent), title: 'Forgot Password - Formini' },
      { path: 'admin', loadComponent: () => import('./features/auth/admin-login/admin-login.component').then(m => m.AdminLoginComponent), title: 'Admin Portal - Formini' },
    ],
  },
  {
    path: 'candidat', canActivate: [authGuard, roleGuard(['CANDIDAT'])],
    loadComponent: () => import('./shared/components/sidebar/candidate-layout.component').then(m => m.CandidateLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/candidat/dashboard/dashboard.component').then(m => m.CandidatDashboardComponent) },
      { path: 'mes-cours', loadComponent: () => import('./features/candidat/mes-cours/mes-cours.component').then(m => m.MesCoursComponent) },
      { path: 'wishlist', loadComponent: () => import('./features/candidat/wishlist/wishlist.component').then(m => m.WishlistComponent) },
      { path: 'lecon/:id', loadComponent: () => import('./features/candidat/lecon/lecon.component').then(m => m.LeconComponent) },
      { path: 'quiz/:id', loadComponent: () => import('./features/candidat/quiz/quiz.component').then(m => m.QuizComponent) },
      { path: 'certificats', loadComponent: () => import('./features/candidat/certificats/certificats.component').then(m => m.CertificatsComponent) },
      { path: 'profil', loadComponent: () => import('./features/candidat/profil/profil.component').then(m => m.ProfilComponent) },
      { path: 'messages', loadComponent: () => import('./features/candidat/messages/messages.component').then(m => m.MessagesComponent) },
      { path: 'settings', loadComponent: () => import('./features/candidat/settings/settings.component').then(m => m.SettingsComponent) },
    ],
  },
  {
    path: 'formateur', canActivate: [authGuard, roleGuard(['FORMATEUR'])],
    loadComponent: () => import('./shared/components/sidebar/trainer-layout.component').then(m => m.TrainerLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/formateur/dashboard/dashboard.component').then(m => m.FormateurDashboardComponent) },
      { path: 'mes-cours', loadComponent: () => import('./features/formateur/mes-cours/mes-cours.component').then(m => m.FormateurMesCoursComponent) },
      { path: 'creer-cours', loadComponent: () => import('./features/formateur/creer-cours/creer-cours.component').then(m => m.CreerCoursComponent) },
      { path: 'etudiants', loadComponent: () => import('./features/formateur/etudiants/etudiants.component').then(m => m.EtudiantsComponent) },
      { path: 'analytics', loadComponent: () => import('./features/formateur/analytics/analytics.component').then(m => m.AnalyticsComponent) },
      { path: 'profil', loadComponent: () => import('./features/formateur/profil/profil.component').then(m => m.FormateurProfilComponent) },
      { path: 'messages', loadComponent: () => import('./features/candidat/messages/messages.component').then(m => m.MessagesComponent) },
      { path: 'settings', loadComponent: () => import('./features/candidat/settings/settings.component').then(m => m.SettingsComponent) },
    ],
  },
  {
    path: 'admin', canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () => import('./shared/components/sidebar/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'users', loadComponent: () => import('./features/admin/users/users.component').then(m => m.AdminUsersComponent) },
      { path: 'courses', loadComponent: () => import('./features/admin/courses/courses.component').then(m => m.AdminCoursesComponent) },
      { path: 'categories', loadComponent: () => import('./features/admin/categories/categories.component').then(m => m.AdminCategoriesComponent) },
      { path: 'messages', loadComponent: () => import('./features/admin/messages/admin-messages.component').then(m => m.AdminMessagesComponent) },
      { path: 'reports', loadComponent: () => import('./features/admin/reports/reports.component').then(m => m.AdminReportsComponent) },
      { path: 'activity-logs', loadComponent: () => import('./features/admin/activity-logs/activity-logs.component').then(m => m.AdminActivityLogsComponent) },
      { path: 'project-tests', loadComponent: () => import('./features/admin/project-tests/project-tests.component').then(m => m.AdminProjectTestsComponent) },
    ],
  },
  { path: '**', loadComponent: () => import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent) },
];
