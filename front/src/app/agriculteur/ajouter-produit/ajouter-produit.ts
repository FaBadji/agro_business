import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProduitService } from '../../services/produit';

@Component({
  selector: 'app-ajouter-produit',
  templateUrl: './ajouter-produit.html',
  imports: [RouterLink, FormsModule, CommonModule],
})
export class AjouterProduitComponent implements OnInit {
  categories: any[] = [];
  loading = false;
  message = '';
  success = false;

  data = {
    nom: '',
    categorie_id: '',
    region: '',
    prix: null,
    quantite: null,
    type_vente: 'les_deux',
    statut: 'mure',
    description: '',
  };

  constructor(private produitSvc: ProduitService, private router: Router) {}

  ngOnInit() {
    this.produitSvc.categories().subscribe((cats: any) => {
      this.categories = cats ?? [];
    });
  }

  soumettre() {
    this.loading = true;
    this.message = '';
    this.produitSvc.creer(this.data).subscribe({
      next: () => {
        this.success = true;
        this.message = 'Produit ajouté avec succès !';
        setTimeout(() => this.router.navigate(['/agriculteur/produits']), 1500);
      },
      error: (err) => {
        this.success = false;
        this.message = err?.error?.message ?? 'Une erreur est survenue.';
        this.loading = false;
      },
    });
  }
}
