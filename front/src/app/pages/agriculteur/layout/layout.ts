import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { DemoMarketplaceService, DemoNotification } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.html',
  styles: [],
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
})
export class LayoutComponent implements OnInit {
  userName = '';
  userInitial = '';
  showNotifications = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private marketplace: DemoMarketplaceService,
  ) {}

  get farmerNotifications(): DemoNotification[] {
    return this.marketplace.notificationsFor('farmer');
  }

  get unreadNotificationCount(): number {
    return this.farmerNotifications.filter((notification) => !notification.read).length;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.marketplace.markNotificationsRead('farmer');
    }
  }

  get pageTitle(): string {
    const titles: Record<string, string> = {
      '/agriculteur/dashboard': 'Tableau de bord',
      '/agriculteur/produits': 'Mes produits',
      '/agriculteur/ajouter-produit': 'Ajouter un produit',
      '/agriculteur/ajout-produit': 'Ajouter un produit',
      '/agriculteur/commandes': 'Mes commandes',
      '/agriculteur/profil': 'Mon profil',
      '/agriculteur/details-vente': 'Détail des ventes',
    };
    return titles[this.router.url.split('?')[0]] ?? 'Espace producteur';
  }

  ngOnInit() {
    const user = this.auth.getUser();
    if (user) {
      this.userName = `${user.prenom} ${user.nom}`;
      this.userInitial = user.prenom?.[0]?.toUpperCase() ?? 'A';
    }
  }

  logout() {
    this.auth.clear();
    void this.router.navigate(['/connexion']);
  }
}
