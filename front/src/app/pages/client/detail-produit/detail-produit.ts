import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';
import { ApiService, ApiProduit } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';
import { produitApiVersClient } from '../../../services/produit.mapper';

@Component({
  selector: 'app-detail-produit',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent],
  templateUrl: './detail-produit.html',
  styleUrl: './detail-produit.scss',
})
export class DetailProduitComponent implements OnInit {
  quantity = 1;
  galleryIndex = 0;
  loading = true;
  notFound = false;
  cartMessage = '';
  showReportDialog = false;
  reportSubmitted = false;
  reportError = '';
  reportForm = { reason: '', description: '' };
  private readonly additionalGalleryImages = [
    '/assets/maquette/tomate.jpg',
    '/assets/maquette/piment.jpg',
    '/assets/maquette/carotte.jpg',
  ];

  /** Produit chargé depuis l'API puis converti en format affichable. */
  product: MarketplaceProduct = {
    name: 'Produit',
    category: 'Autres',
    price: 0,
    unit: 'kg',
    image: '/assets/maquette/tomate.jpg',
    producer: 'Producteur local',
  };

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.galleryIndex = 0;
      this.quantity = 1;
      const id = Number(params.get('id'));
      const name = params.get('product');

      if (id) {
        // GET /api/produits/{id} — fiche produit venant de la base
        this.api.produit(id).subscribe({
          next: (produit: ApiProduit) => {
            this.product = produitApiVersClient(produit);
            this.loading = false;
            this.notFound = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.loading = false;
            this.notFound = true;
            this.cdr.markForCheck();
          },
        });
      } else if (name) {
        // Ancien format (maquettes de démonstration) : on cherche le produit dans le catalogue
        this.api.produits().subscribe({
          next: (response) => {
            const found = response.data.find((item) => item.nom === name);
            if (found) {
              this.product = produitApiVersClient(found);
              this.notFound = false;
            } else {
              this.notFound = true;
            }
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.loading = false;
            this.notFound = true;
            this.cdr.markForCheck();
          },
        });
      } else {
        this.notFound = true;
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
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
    this.quantity = Math.min(this.quantity + 1, this.product.promotionPrice ? 99 : 99);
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

  /** POST /api/panier/produits — ajoute le produit au panier du client connecté. */
  addToCart(goToCart = true): void {
    if (this.auth.getToken().length === 0) {
      // Action réservée aux clients connectés → inscription
      void this.router.navigate(['/inscription']);
      return;
    }
    if (!this.product.id) {
      this.cartMessage = 'Ce produit de démonstration n\'est pas disponible à la vente.';
      return;
    }

    this.cartMessage = '';
    this.api.ajouterAuPanier(this.product.id, this.quantity).subscribe({
      next: () => {
        if (goToCart) {
          void this.router.navigate(['/client/panier']);
          return;
        }
        this.cartMessage = `« ${this.product.name} » (x${this.quantity}) a été ajouté à votre panier.`;
      },
      error: (error) => {
        this.cartMessage = error.error?.message ?? 'Impossible d\'ajouter le produit au panier.';
        this.cdr.markForCheck();
      },
    });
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

  /** POST /api/signalements — enregistré en base, notifie le producteur. */
  submitReport(): void {
    if (!this.reportForm.reason) {
      this.reportError = 'Choisissez le motif du signalement.';
      return;
    }
    if (this.auth.getToken().length === 0) {
      this.showReportDialog = false;
      void this.router.navigate(['/inscription']);
      return;
    }
    if (!this.product.id) {
      this.reportError = 'Ce produit de démonstration ne peut pas être signalé.';
      return;
    }

    this.reportError = '';
    this.api
      .signaler({
        produit_id: this.product.id,
        motif: this.reportForm.reason,
        description: this.reportForm.description.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.reportSubmitted = true;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.reportError = error.error?.message ?? 'Impossible d\'envoyer le signalement.';
          this.cdr.markForCheck();
        },
      });
  }
}
