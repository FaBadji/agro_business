import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { DemoMarketplaceService, MarketplaceProduct } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent],
  templateUrl: './produits.html',
  styleUrl: './produits.scss',
})
export class ProduitsComponent {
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

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
  ) {
    this.route.queryParamMap.subscribe((params) => {
      this.searchTerm = params.get('search') ?? '';
      const requestedCategory = params.get('category');
      const index = this.categories.indexOf(requestedCategory ?? '');
      this.activeCategoryIndex = index >= 0 ? index : 0;
      const requestedProducer = params.get('producer');
      this.producer = this.marketplace.producers.some((producer) => producer.name === requestedProducer)
        ? requestedProducer ?? 'Tous les producteurs'
        : 'Tous les producteurs';
      this.breadcrumb[2].label = this.categoryTitle;
      this.currentPage = 1;
    });
  }

  get filteredProducts(): MarketplaceProduct[] {
    const category = this.categories[this.activeCategoryIndex];
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    const filtered = this.marketplace.products.filter((product) => {
      const matchesCategory = this.activeCategoryIndex === 0 || product.category === category;
      const matchesSearch = !query || `${product.name} ${product.category} ${product.producer}`.toLocaleLowerCase('fr').includes(query);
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
    return this.marketplace.producers.map((producer) => producer.name);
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

  addToCart(product: MarketplaceProduct): void {
    const price = product.promotionPrice ?? product.price;
    this.marketplace.addToCart({
      name: product.name,
      unitPrice: price,
      unitLabel: `${price.toLocaleString('fr-FR')} FCFA / ${product.unit}`,
      quantity: 1,
      image: product.image,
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
