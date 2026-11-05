import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DemoMarketplaceService } from '../../services/demo-marketplace.service';

@Component({
  selector: 'app-client-header',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './client-header.html',
})
export class ClientHeaderComponent {
  @Input() compact = false;
  @Input() compactHeight = 80;
  @Input() searchIcon = 'search';
  @Input() searchPlaceholder = 'Rechercher un produit...';

  searchTerm = '';

  constructor(
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
  ) {}

  get cartCount(): number {
    return this.marketplace.cartItems.length;
  }

  search(): void {
    void this.router.navigate(['/client/produits'], {
      queryParams: this.searchTerm.trim() ? { search: this.searchTerm.trim() } : {},
    });
  }
}
