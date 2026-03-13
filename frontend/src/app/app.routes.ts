import { Routes } from '@angular/router';
import { Register } from './register/register';
import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { DashboardOverview } from './dashboard/overview/dashboard-overview';
import { LandingComponent } from './landing/landing';
import { ProfileComponent } from './profile/profile';
import { ClassDetail } from './class-detail/class-detail';
import { authGuard } from './auth.guard';
import { CreateSchoolComponent } from './dashboard/create-school/create-school';
import { CreateClassComponent } from './dashboard/create-class/create-class';
import { SchoolProfileComponent } from './school-profile/school-profile.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      { path: '', component: DashboardOverview },
      { path: 'profile/:username', component: ProfileComponent, canActivate: [authGuard] },
      { path: 'school/:id', component: SchoolProfileComponent },
      { path: 'class/:id', component: ClassDetail },
      { path: 'map', loadComponent: () => import('./features/map/map-view.component').then(m => m.MapViewComponent) },
      { path: 'create-school', component: CreateSchoolComponent },
      { path: 'create-class', component: CreateClassComponent },
      { path: 'create-event', loadComponent: () => import('./dashboard/create-event/create-event').then(m => m.CreateEventComponent) },
      { path: 'chat', loadComponent: () => import('./chat/chat.component').then(m => m.ChatComponent) }
    ]
  },
  { path: '**', redirectTo: '' }
];