import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProduitService } from '../../../services/produit';

@Component({
  selector: 'app-produits',
  templateUrl: './produits.html',
  imports: [RouterLink, CommonModule],
})
export class ProduitsComponent implements OnInit {
  produits: any[] = [];
  totalKg = 0;
  revenus = 0;
  alertes = 0;

  constructor(private produitSvc: ProduitService) {}

  ngOnInit() {
    this.produitSvc.mesProduits().subscribe((res: any) => {
      this.produits = res?.data ?? res ?? [];
      this.alertes = this.produits.filter(p => p.quantite < 10).length;
      this.totalKg = this.produits.reduce((s, p) => s + Number(p.quantite), 0);
      this.revenus = this.produits.reduce((s, p) => s + Number(p.prix) * 10, 0);
    });
  }

  getStockPercent(p: any): number {
    const total = this.getTotal(p);
    return total > 0 ? Math.min((p.quantite / total) * 100, 100) : 0;
  }

  getTotal(p: any): number {
    return p.quantite_initiale ?? p.quantite + 10;
  }

  getVendu(p: any): number {
    return this.getTotal(p) - p.quantite;
  }

  editer(produit: any) {
    alert(`Modifier : ${produit.nom}`);
  }

  supprimer(id: number) {
    if (confirm('Supprimer ce produit ?')) {
      this.produitSvc.supprimer(id).subscribe(() => {
        this.produits = this.produits.filter(p => p.id !== id);
      });
    }
  }
}
