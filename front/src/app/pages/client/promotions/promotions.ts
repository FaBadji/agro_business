import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';
import { produitApiVersClient } from '../../../services/produit.mapper';
import type { MarketplaceProduct } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-promotions',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './promotions.html',
})
export class PromotionsComponent implements OnInit {
  message = '';
  loading = true;
  loadError = '';

  /**
   * Vraies promotions du catalogue : produits dont un agriculteur a baissé le prix
   * (GET /api/produits?promotions=1). Le libellé affiche le pourcentage de baisse.
   */
  offers: Array<{ product: MarketplaceProduct; label: string }> = [];

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.api.produits({ promotions: true }).subscribe({
      next: (response) => {
        this.offers = response.data
          .filter((produit) => produit.en_promotion === true)
          .map((produit) => ({
            product: produitApiVersClient(produit),
            label: produit.reduction_pourcentage
              ? `-${produit.reduction_pourcentage}%`
              : 'Prix réduit',
          }));
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'Impossible de charger les promotions. Vérifiez que le serveur backend est démarré.';
        this.cdr.markForCheck();
      },
    });
  }

  addToCart(product: MarketplaceProduct): void {
    if (!this.auth.getToken()) {
      void this.router.navigate(['/inscription']);
      return;
    }
    if (!product.id) {
      this.message = 'Ce produit ne peut pas être commandé.';
      return;
    }
    this.api.ajouterAuPanier(product.id, 1).subscribe({
      next: () => void this.router.navigate(['/client/panier']),
      error: (error) => {
        this.message = error.error?.message ?? 'Impossible d\'ajouter le produit au panier.';
        this.cdr.markForCheck();
      },
    });
  }
}
