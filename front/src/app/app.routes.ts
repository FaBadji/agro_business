import { Routes } from '@angular/router';
import { LayoutComponent } from './agriculteur/layout/layout';

export const routes: Routes = [
  {
    path: 'agriculteur',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./agriculteur/dashboard/dashboard').then(m => m.DashboardComponent),
      },
      {
        path: 'produits',
        loadComponent: () => import('./agriculteur/produits/produits').then(m => m.ProduitsComponent),
      },
      {
        path: 'ajouter-produit',
        loadComponent: () => import('./agriculteur/ajouter-produit/ajouter-produit').then(m => m.AjouterProduitComponent),
      },
      {
        path: 'commandes',
        loadComponent: () => import('./agriculteur/commandes/commandes').then(m => m.CommandesComponent),
      },
      {
        path: 'profil',
        loadComponent: () => import('./agriculteur/profil/profil').then(m => m.ProfilComponent),
      },
    ],
  },
  { path: '', redirectTo: '/agriculteur/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/agriculteur/dashboard' },
];
