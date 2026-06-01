import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'dashboard/profile/:username',
    renderMode: RenderMode.Client
  },
  {
    path: 'dashboard/school/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'dashboard/class/:id',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
