import { Routes } from '@angular/router';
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
import { EspaceAgriculteurComponent } from './pages/agriculteur/espace-agriculteur/espace-agriculteur';
import { ProduitsAgriculteurComponent } from './pages/agriculteur/produits-agriculteur/produits-agriculteur';
import { AjoutProduitComponent } from './pages/agriculteur/ajout-produit/ajout-produit';
import { CommandesAgriculteurComponent } from './pages/agriculteur/commandes-agriculteur/commandes-agriculteur';
import { ProfilAgriculteurComponent } from './pages/agriculteur/profil-agriculteur/profil-agriculteur';
import { DetailsVenteComponent } from './pages/agriculteur/details-vente/details-vente';
import { LayoutComponent } from './pages/agriculteur/layout/layout';

export const routes: Routes = [
  { path: '', redirectTo: 'agriculteur/dashboard', pathMatch: 'full' },
  { path: 'accueil', component: HomeComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: 'connexion', component: ConnexionComponent },
  { path: 'login', redirectTo: 'connexion', pathMatch: 'full' },
  { path: 'profil', component: ProfilComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'client', component: TableauBordClientComponent },
  { path: 'client/produits', component: ProduitsComponent },
  { path: 'client/detail-produit', component: DetailProduitComponent },
  { path: 'client/panier', component: PanierComponent },
  { path: 'client/commandes', component: CommandesComponent },
  { path: 'client/profil', component: ProfilClientPageComponent },
  { path: 'client/producteurs', component: ProducteursComponent },
  { path: 'client/promotions', component: PromotionsComponent },
  { path: 'client/a-propos', component: AProposComponent },
  { path: 'client/contact', component: ContactClientComponent },
  {
    path: 'agriculteur',
    component: LayoutComponent,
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
      { path: 'ajout-produit', component: AjoutProduitComponent },
      { path: 'details-vente', component: DetailsVenteComponent },
    ],
  },
  { path: 'espace-agriculteur', component: EspaceAgriculteurComponent },
  { path: 'espace-agriculteur/produits', component: ProduitsAgriculteurComponent },
  { path: 'espace-agriculteur/ajout-produit', component: AjoutProduitComponent },
  { path: 'espace-agriculteur/commandes', component: CommandesAgriculteurComponent },
  { path: 'espace-agriculteur/profil', component: ProfilAgriculteurComponent },
  { path: 'espace-agriculteur/details-vente', component: DetailsVenteComponent },
  { path: '**', redirectTo: 'client' },
];
