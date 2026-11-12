import { Routes } from '@angular/router';
import {
  authGuard,
  adminGuard,
  agriculteurGuard,
  agriculteurChildGuard,
  clientGuard,
  clientChildGuard,
  guestGuard,
} from './services/exiger-connexion';
import { HomeComponent } from './pages/home/home';
import { InscriptionComponent } from './pages/inscription/inscription';
import { ConnexionComponent } from './pages/connexion/connexion';
import { ProfilComponent } from './pages/profil/profil';
import { AdminComponent } from './pages/admin/admin';
import { TableauBordClientComponent } from './pages/client/tableau-bord-client/tableau-bord-client';
import { ProduitsComponent } from './pages/client/produits/produits';
import { DetailProduitComponent } from './pages/client/detail-produit/detail-produit';
import { PanierComponent } from './pages/client/panier/panier';
import { CommandesComponent } from './pages/client/commandes/commandes';
import { ProfilClientPageComponent } from './pages/client/profil-client/profil-client';
import { ProducteursComponent } from './pages/client/producteurs/producteurs';
import { PromotionsComponent } from './pages/client/promotions/promotions';
import { AProposComponent } from './pages/client/a-propos/a-propos';
import { ContactClientComponent } from './pages/client/contact/contact';
import { DetailsVenteComponent } from './pages/agriculteur/details-vente/details-vente';
import { LayoutComponent } from './pages/agriculteur/layout/layout';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'accueil', redirectTo: '', pathMatch: 'full' },
  { path: 'inscription', component: InscriptionComponent, canActivate: [guestGuard] },
  { path: 'connexion', component: ConnexionComponent, canActivate: [guestGuard] },
  { path: 'login', redirectTo: 'connexion', pathMatch: 'full' },
  { path: 'profil', component: ProfilComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  {
    // TOUT l'espace client est protégé : sans session → /inscription
    path: 'client',
    canActivate: [clientGuard],
    canActivateChild: [clientChildGuard],
    children: [
      { path: '', component: TableauBordClientComponent },
      { path: 'produits', component: ProduitsComponent },
      { path: 'detail-produit', component: DetailProduitComponent },
      { path: 'panier', component: PanierComponent },
      { path: 'commandes', component: CommandesComponent },
      { path: 'profil', component: ProfilClientPageComponent },
      { path: 'producteurs', component: ProducteursComponent },
      { path: 'promotions', component: PromotionsComponent },
      { path: 'a-propos', component: AProposComponent },
      { path: 'contact', component: ContactClientComponent },
    ],
  },
  {
    // TOUT l'espace agriculteur est protégé : sans session → /inscription
    path: 'agriculteur',
    component: LayoutComponent,
    canActivate: [agriculteurGuard],
    canActivateChild: [agriculteurChildGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/agriculteur/dashboard/dashboard').then(m => m.DashboardComponent),
      },
      {
        path: 'produits',
        loadComponent: () => import('./pages/agriculteur/produits/produits').then(m => m.ProduitsComponent),
      },
      {
        path: 'ajouter-produit',
        loadComponent: () => import('./pages/agriculteur/ajouter-produit/ajouter-produit').then(m => m.AjouterProduitComponent),
      },
      {
        path: 'commandes',
        loadComponent: () => import('./pages/agriculteur/commandes/commandes').then(m => m.CommandesComponent),
      },
      {
        path: 'profil',
        loadComponent: () => import('./pages/agriculteur/profil/profil').then(m => m.ProfilComponent),
      },
      { path: 'ajout-produit', redirectTo: '/agriculteur/ajouter-produit', pathMatch: 'full' },
      { path: 'details-vente', component: DetailsVenteComponent },
    ],
  },
  { path: 'espace-agriculteur', redirectTo: '/agriculteur/dashboard', pathMatch: 'full' },
  { path: 'espace-agriculteur/produits', redirectTo: '/agriculteur/produits', pathMatch: 'full' },
  { path: 'espace-agriculteur/ajout-produit', redirectTo: '/agriculteur/ajouter-produit', pathMatch: 'full' },
  { path: 'espace-agriculteur/commandes', redirectTo: '/agriculteur/commandes', pathMatch: 'full' },
  { path: 'espace-agriculteur/profil', redirectTo: '/agriculteur/profil', pathMatch: 'full' },
  { path: 'espace-agriculteur/details-vente', redirectTo: '/agriculteur/details-vente', pathMatch: 'full' },
  { path: '**', redirectTo: 'client' },
];
