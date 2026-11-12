import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FarmerProduct, ProduitService } from '../../../services/produit';

@Component({
  selector: 'app-produits',
  templateUrl: './produits.html',
  imports: [RouterLink, CommonModule],
})
export class ProduitsComponent implements OnInit {
  produits: FarmerProduct[] = [];
  loading = true;
  error = '';
  deletingId: number | null = null;

  constructor(
    private readonly produitSvc: ProduitService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.chargerProduits();
  }

  get stockTotal(): number {
    return this.produits.reduce((total, produit) => total + produit.quantite, 0);
  }

  get alertes(): number {
    return this.produits.filter((produit) => produit.quantite < 10).length;
  }

  get produitsIndisponibles(): number {
    return this.produits.filter((produit) => produit.quantite === 0).length;
  }

  imageIndisponible(produit: FarmerProduct): void {
    produit.imageUrl = '';
    this.cdr.markForCheck();
  }

  editer(produit: FarmerProduct): void {
    void this.router.navigate(['/agriculteur/ajouter-produit'], {
      queryParams: { id: produit.id },
    });
  }

  supprimer(produit: FarmerProduct): void {
    if (!confirm(`Supprimer « ${produit.nom} » ?`)) {
      return;
    }

    this.deletingId = produit.id;
    this.error = '';
    this.produitSvc.supprimer(produit.id).subscribe({
      next: () => {
        this.produits = this.produits.filter((item) => item.id !== produit.id);
        this.deletingId = null;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de supprimer ce produit.';
        this.deletingId = null;
        this.cdr.markForCheck();
      },
    });
  }

  private chargerProduits(): void {
    this.loading = true;
    this.error = '';
    this.produitSvc.mesProduits().subscribe({
      next: (response) => {
        this.produits = response.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de charger vos produits.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
