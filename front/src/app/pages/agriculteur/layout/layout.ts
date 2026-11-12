import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api.service';
import { ApiNotification } from '../../../services/api.service';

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
  notifications: ApiNotification[] = [];
  notificationsLoading = false;
  notificationsError = '';

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  get unreadNotificationCount(): number {
    return this.notifications.filter((notification) => !notification.lu).length;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.chargerNotifications();
    }
  }

  marquerLue(notification: ApiNotification): void {
    if (notification.lu) {
      return;
    }

    this.api.marquerNotificationLue(notification.id).subscribe({
      next: () => {
        notification.lu = true;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.notificationsError = error.error?.message ?? 'Impossible de marquer cette notification comme lue.';
        this.cdr.markForCheck();
      },
    });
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

  ngOnInit(): void {
    const user = this.auth.getUser();
    if (user) {
      this.userName = `${user.prenom} ${user.nom}`;
      this.userInitial = user.prenom?.[0]?.toUpperCase() ?? 'A';
    }
    this.chargerNotifications();
  }

  logout() {
    // Révoque le token Sanctum côté Laravel (l'échec est ignoré : la session locale est vidée quand même)
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }

  private chargerNotifications(): void {
    this.notificationsLoading = true;
    this.notificationsError = '';
    this.api.notifications().subscribe({
      next: ({ data }) => {
        this.notifications = data;
        this.notificationsLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.notificationsError = error.error?.message ?? 'Impossible de charger les notifications.';
        this.notificationsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
