import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth';
import { produitApiVersClient } from '../../../services/produit.mapper';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent],
  templateUrl: './produits.html',
  styleUrl: './produits.scss',
})
export class ProduitsComponent implements OnInit {
  breadcrumb: Array<{ label: string; link: string | null }> = [
    { label: 'Accueil', link: '/client' },
    { label: 'Catégories', link: '/client/produits' },
    { label: 'Légumes', link: null },
  ];

  activeCategoryIndex = 0;

  categories = ['Tous les produits', 'Légumes', 'Fruits', 'Céréales', 'Tubercules', 'Épices', 'Autres'];

  priceFilters = [
    'Moins de 500 FCFA',
    '500 – 1 000 FCFA',
    '1 000 – 2 000 FCFA',
    'Plus de 2 000 FCFA',
  ];

  priceChecks: boolean[] = [false, false, false, false];

  searchTerm = '';
  producer = 'Tous les producteurs';
  orderBy = 'Pertinence';
  currentPage = 1;
  readonly pageSize = 6;
  readonly Math = Math;

  /** Catalogue chargé depuis GET /api/produits. */
  products: MarketplaceProduct[] = [];
  loading = true;
  loadError = '';
  cartMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.route.queryParamMap.subscribe((params) => {
      this.searchTerm = params.get('search') ?? '';
      const requestedCategory = params.get('category');
      const index = this.categories.indexOf(requestedCategory ?? '');
      this.activeCategoryIndex = index >= 0 ? index : 0;
      const requestedProducer = params.get('producer');
      this.producer =
        requestedProducer && this.producers.includes(requestedProducer)
          ? requestedProducer
          : 'Tous les producteurs';
      this.breadcrumb[2].label = this.categoryTitle;
      this.currentPage = 1;
    });
  }

  ngOnInit(): void {
    // GET http://localhost:8000/api/produits
    this.api.produits().subscribe({
      next: (response) => {
        // On convertit les produits API en format affichable par les cartes
        this.products = response.data.map(produitApiVersClient);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'Impossible de charger le catalogue. Vérifiez que le serveur backend est démarré.';
        this.cdr.markForCheck();
      },
    });
  }

  get filteredProducts(): MarketplaceProduct[] {
    const category = this.categories[this.activeCategoryIndex];
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    const filtered = this.products.filter((product) => {
      const matchesCategory = this.activeCategoryIndex === 0 || product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.producer}`.toLocaleLowerCase('fr').includes(query);
      const effectivePrice = product.promotionPrice ?? product.price;
      const matchesPrice = this.priceChecks.some(Boolean)
        ? this.priceChecks[this.priceBand(effectivePrice)]
        : true;
      const matchesProducer = this.producer === 'Tous les producteurs' || product.producer === this.producer;
      return matchesCategory && matchesSearch && matchesPrice && matchesProducer;
    });

    return filtered.sort((first, second) => {
      if (this.orderBy === 'Prix croissant') return first.price - second.price;
      if (this.orderBy === 'Prix décroissant') return second.price - first.price;
      return 0;
    });
  }

  get categoryTitle(): string {
    return this.categories[this.activeCategoryIndex];
  }

  get producers(): string[] {
    return [...new Set(this.products.map((product) => product.producer))];
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredProducts.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from({ length: this.pageCount }, (_, index) => index + 1);
  }

  get paginatedProducts(): MarketplaceProduct[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(start, start + this.pageSize);
  }

  setCategory(index: number): void {
    this.activeCategoryIndex = index;
    this.currentPage = 1;
    this.breadcrumb[2].label = this.categoryTitle;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: index === 0 ? null : this.categories[index] },
      queryParamsHandling: 'merge',
    });
  }

  /** POST /api/panier/produits — exige une session, sinon renvoie vers l'inscription. */
  addToCart(product: MarketplaceProduct): void {
    if (!product.id) {
      this.cartMessage = 'Ce produit de démonstration n\'est pas disponible à la vente.';
      return;
    }
    if (this.auth.getToken().length === 0) {
      void this.router.navigate(['/inscription']);
      return;
    }

    this.cartMessage = '';
    this.api.ajouterAuPanier(product.id, 1).subscribe({
      next: () => {
        void this.router.navigate(['/client/panier']);
      },
      error: (error) => {
        this.cartMessage = error.error?.message ?? 'Impossible d\'ajouter le produit au panier.';
        this.cdr.markForCheck();
      },
    });
  }

  isFavorite(name: string): boolean {
    return this.marketplace.favorites.has(name);
  }

  toggleFavorite(name: string): void {
    if (this.isFavorite(name)) {
      this.marketplace.favorites.delete(name);
    } else {
      this.marketplace.favorites.add(name);
    }
  }

  setPage(page: number): void {
    this.currentPage = Math.max(1, Math.min(page, this.pageCount));
  }

  private priceBand(price: number): number {
    if (price < 500) return 0;
    if (price <= 1000) return 1;
    if (price <= 2000) return 2;
    return 3;
  }
}
