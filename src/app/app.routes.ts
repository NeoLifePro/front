import { Routes } from '@angular/router';

import { PublicLayout } from './layouts/public-layout/public-layout';
import { AppLayout } from './layouts/app-layout/app-layout';

import { Items } from './pages/items/items';
import { Accounts } from './pages/accounts/accounts';
import { Storage } from './pages/storage/storage';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      // потом сюда Home/Login/Register
    ]
  },

  {
    path: 'app',
    component: AppLayout,
    children: [
      { path: '', redirectTo: 'items', pathMatch: 'full' },
      { path: 'items', component: Items },
      { path: 'accounts', component: Accounts },
      { path: 'storage', component: Storage },
    ]
  },

  { path: '**', redirectTo: 'app/items' }
];