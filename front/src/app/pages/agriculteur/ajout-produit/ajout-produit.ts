import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-ajout-produit',
  standalone: true,
  imports: [FormsModule, RouterLink, FarmerShellComponent],
  templateUrl: './ajout-produit.html',
  styleUrl: './ajout-produit.scss',
})
export class AjoutProduitComponent {
  categories = ['Légumes', 'Fruits', 'Céréales', 'Tubercules', 'Épices', 'Autres'];
  units = ['kg', 'g', 'pièce', 'sac'];
  productName = '';
  category = 'Légumes';
  description = '';
  quantity = 100;
  unit = 'kg';
  retailPrice = 500;
  wholesalePrice = 400;
  location = 'Thiès, Sénégal';
  photoName = '';
  message = '';
  editingProductId: string | null = null;

  constructor(
    route: ActivatedRoute,
    private readonly marketplace: DemoMarketplaceService,
  ) {
    route.queryParamMap.subscribe((params) => {
      const productName = params.get('produit');
      const existing = productName
        ? marketplace.farmerProducts.find((product) => product.name === productName)
        : undefined;
      this.editingProductId = existing?.id ?? null;
      if (existing) {
        this.productName = existing.name;
        this.category = existing.category;
        this.description = existing.description;
        this.quantity = existing.total;
        this.unit = existing.unit;
        this.retailPrice = existing.price;
        this.wholesalePrice = existing.wholesalePrice;
        this.location = existing.location;
        this.photoName = existing.photoName;
      }
    });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.photoName = input.files?.[0]?.name ?? '';
  }

  saveDraft(): void {
    if (!this.productName.trim()) {
      this.message = 'Renseignez le nom du produit avant de l’enregistrer.';
      return;
    }
    this.saveProduct(true);
    this.message = 'Votre brouillon a été enregistré.';
  }

  publishProduct(): void {
    if (!this.productName.trim()) {
      this.message = 'Renseignez le nom du produit avant de le publier.';
      return;
    }
    this.saveProduct(false);
    this.message = `${this.productName} a été publié.`;
  }

  private saveProduct(draft: boolean): void {
    this.marketplace.saveFarmerProduct({
      name: this.productName.trim(),
      category: this.category,
      description: this.description.trim(),
      price: this.retailPrice,
      wholesalePrice: this.wholesalePrice,
      total: this.quantity,
      remaining: this.quantity,
      unit: this.unit,
      location: this.location.trim(),
      photoName: this.photoName,
    }, this.editingProductId, draft);
  }
}
