import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-promotions',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './promotions.html',
})
export class PromotionsComponent {
  message = '';

  constructor(private readonly marketplace: DemoMarketplaceService) {}

  get offers(): Array<{ product: MarketplaceProduct; label: string }> {
    return this.marketplace.promotions.flatMap((offer) => {
      const product = this.marketplace.products.find((item) => item.name === offer.productName);
      return product?.promotionPrice ? [{ product, label: offer.label }] : [];
    });
  }

  addToCart(product: MarketplaceProduct): void {
    const price = product.promotionPrice ?? product.price;
    this.marketplace.addToCart({
      name: product.name,
      unitPrice: price,
      unitLabel: `${price.toLocaleString('fr-FR')} FCFA / ${product.unit}`,
      quantity: 1,
      image: product.image,
    });
    this.message = `${product.name} ajouté au panier au tarif promotionnel.`;
  }
}
