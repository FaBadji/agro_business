import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';
import { DemoMarketplaceService, StockProduct } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-produits-agriculteur',
  standalone: true,
  imports: [RouterLink, FarmerShellComponent],
  templateUrl: './produits-agriculteur.html',
  styleUrl: './produits-agriculteur.scss',
})
export class ProduitsAgriculteurComponent {
  readonly products: StockProduct[];

  constructor(private readonly marketplace: DemoMarketplaceService) {
    this.products = marketplace.farmerProducts;
  }

  get totalSold(): number { return this.products.reduce((sum, product) => sum + product.sold, 0); }
  get lowStockCount(): number { return this.products.filter((product) => product.remaining < 5).length; }
  removeProduct(product: StockProduct): void { this.marketplace.removeFarmerProduct(product.id); }
}
