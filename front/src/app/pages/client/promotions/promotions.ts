import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-promotions',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './promotions.html',
})
export class PromotionsComponent {
  message = '';

  constructor(
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  get offers(): Array<{ product: MarketplaceProduct; label: string }> {
    return this.marketplace.promotions.flatMap((offer) => {
      const product = this.marketplace.products.find((item) => item.name === offer.productName);
      return product?.promotionPrice ? [{ product, label: offer.label }] : [];
    });
  }

  addToCart(product: MarketplaceProduct): void {
    if (!this.auth.getToken()) {
      void this.router.navigate(['/inscription']);
      return;
    }
    if (!product.id) {
      this.message = 'Cette offre de démonstration ne peut pas être commandée.';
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
