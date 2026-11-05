import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-detail-produit',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent],
  templateUrl: './detail-produit.html',
  styleUrl: './detail-produit.scss',
})
export class DetailProduitComponent {
  quantity = 1;
  selectedName = 'Tomate fraîche';
  galleryIndex = 0;
  showReportDialog = false;
  reportSubmitted = false;
  reportError = '';
  reportForm = { reason: '', description: '' };
  private readonly additionalGalleryImages = [
    '/assets/maquette/tomate.jpg',
    '/assets/maquette/piment.jpg',
    '/assets/maquette/carotte.jpg',
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
  ) {
    this.route.queryParamMap.subscribe((params) => {
      this.selectedName = params.get('product') ?? 'Tomate fraîche';
      this.galleryIndex = 0;
    });
  }

  get product(): MarketplaceProduct {
    return this.marketplace.products.find((item) => item.name === this.selectedName)
      ?? this.marketplace.products[0];
  }

  get currentImage(): string {
    return this.galleryImages[this.galleryIndex];
  }

  get galleryImages(): string[] {
    return [...new Set([this.product.image, ...this.additionalGalleryImages])];
  }

  get isFavorite(): boolean {
    return this.marketplace.favorites.has(this.product.name);
  }

  get effectivePrice(): number {
    return this.product.promotionPrice ?? this.product.price;
  }

  decreaseQuantity(): void {
    this.quantity = Math.max(1, this.quantity - 1);
  }

  increaseQuantity(): void {
    this.quantity += 1;
  }

  changeImage(direction: number): void {
    this.galleryIndex = (this.galleryIndex + direction + this.galleryImages.length) % this.galleryImages.length;
  }

  toggleFavorite(): void {
    if (this.isFavorite) {
      this.marketplace.favorites.delete(this.product.name);
    } else {
      this.marketplace.favorites.add(this.product.name);
    }
  }

  addToCart(goToCart = false): void {
    this.marketplace.addToCart({
      name: this.product.name,
      unitPrice: this.effectivePrice,
      unitLabel: `${this.effectivePrice.toLocaleString('fr-FR')} FCFA / ${this.product.unit}`,
      quantity: this.quantity,
      image: this.product.image,
    });
    if (goToCart) {
      void this.router.navigate(['/client/panier']);
    }
  }

  openReportDialog(): void {
    this.reportForm = { reason: '', description: '' };
    this.reportError = '';
    this.reportSubmitted = false;
    this.showReportDialog = true;
  }

  closeReportDialog(): void {
    this.showReportDialog = false;
  }

  submitReport(): void {
    if (!this.reportForm.reason) {
      this.reportError = 'Choisissez le motif du signalement.';
      return;
    }

    this.marketplace.reportProduct({
      productName: this.product.name,
      producerName: this.product.producer,
      reason: this.reportForm.reason,
      description: this.reportForm.description.trim(),
      reporterName: 'Client',
    });
    this.reportSubmitted = true;
    this.reportError = '';
  }
}
