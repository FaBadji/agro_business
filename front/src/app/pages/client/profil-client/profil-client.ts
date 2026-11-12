import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-profil-client',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './profil-client.html',
})
export class ProfilClientPageComponent {
  editing = false;
  saved = false;
  profile = { name: 'Fatou Badji', email: 'fatou.badji@email.com', phone: '+221 77 123 45 67', address: 'Saint-Louis, Sénégal' };
  private savedProfile = { ...this.profile };

  constructor(
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  get favoriteProducts() {
    return this.marketplace.products.filter((product) => this.marketplace.favorites.has(product.name));
  }

  removeFavorite(name: string): void {
    this.marketplace.favorites.delete(name);
  }

  startEditing(): void {
    this.savedProfile = { ...this.profile };
    this.saved = false;
    this.editing = true;
  }

  cancelEditing(): void {
    this.profile = { ...this.savedProfile };
    this.editing = false;
  }

  saveProfile(): void {
    this.profile.name = this.profile.name.trim();
    this.profile.email = this.profile.email.trim();
    this.profile.phone = this.profile.phone.trim();
    this.profile.address = this.profile.address.trim();
    this.savedProfile = { ...this.profile };
    this.editing = false;
    this.saved = true;
  }

  /** Déconnexion réelle : révoque le token Sanctum, vide la session, retour à l'accueil. */
  seDeconnecter(): void {
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }
}
