import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { ApiService, ApiUser } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-profil-client',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './profil-client.html',
})
export class ProfilClientPageComponent implements OnInit {
  editing = false;
  saved = false;
  saveError = '';
  profile = { prenom: '', nom: '', telephone: '', adresse: '' };
  private savedProfile = { ...this.profile };

  constructor(
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // La session est déjà validée par clientGuard ; on affiche d'abord le compte en cache,
    // puis on rafraîchit auprès du backend (GET /api/me).
    const cached = this.auth.getUser();
    if (cached) {
      this.appliquerProfil(cached);
    }
    this.api.me().subscribe({
      next: (user) => {
        this.auth.setSession(user, this.auth.getToken());
        this.appliquerProfil(user);
        this.cdr.markForCheck();
      },
      error: () => undefined,
    });
  }

  private appliquerProfil(user: ApiUser): void {
    this.profile = {
      prenom: user.prenom,
      nom: user.nom,
      telephone: user.telephone,
      adresse: user.adresse ?? '',
    };
    this.savedProfile = { ...this.profile };
  }

  get favoriteProducts() {
    return this.marketplace.products.filter((product) => this.marketplace.favorites.has(product.name));
  }

  removeFavorite(name: string): void {
    this.marketplace.favorites.delete(name);
  }

  startEditing(): void {
    this.savedProfile = { ...this.profile };
    this.saved = false;
    this.saveError = '';
    this.editing = true;
  }

  cancelEditing(): void {
    this.profile = { ...this.savedProfile };
    this.editing = false;
  }

  /** PATCH /api/me — met à jour le profil en base puis rafraîchit la session. */
  saveProfile(): void {
    const prenom = this.profile.prenom.trim();
    const nom = this.profile.nom.trim();
    if (!prenom || !nom) {
      this.saveError = 'Le prénom et le nom sont obligatoires.';
      return;
    }

    this.api.updateMe({ nom, prenom, adresse: this.profile.adresse.trim() }).subscribe({
      next: (user) => {
        this.auth.setSession(user, this.auth.getToken());
        this.savedProfile = { ...this.profile };
        this.editing = false;
        this.saved = true;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.saveError = error.error?.message ?? 'La mise à jour du profil a échoué côté serveur.';
        this.cdr.markForCheck();
      },
    });
  }

  /** Déconnexion réelle : révoque le token Sanctum, vide la session, retour à l'accueil. */
  seDeconnecter(): void {
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }
}
