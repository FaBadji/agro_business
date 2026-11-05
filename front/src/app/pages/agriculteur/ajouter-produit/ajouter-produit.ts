import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProduitService } from '../../../services/produit';

@Component({
  selector: 'app-ajouter-produit',
  templateUrl: './ajouter-produit.html',
  imports: [RouterLink, FormsModule, CommonModule],
})
export class AjouterProduitComponent implements OnInit {
  categories: Array<{ id: number; nom: string }> = [];
  loading = false;
  message = '';
  success = false;
  imagePreview = '';
  imageError = '';
  imageFileName = '';
  private imageFile: File | null = null;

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
    if (!this.imageFile || !this.imagePreview) {
      this.success = false;
      this.message = 'Ajoutez une photo du produit avant de continuer.';
      return;
    }

    this.loading = true;
    this.message = '';
    this.produitSvc.creer({ ...this.data, imageUrl: this.imagePreview }).subscribe({
      next: () => {
        this.success = true;
        this.message = 'Produit ajouté avec succès !';
        this.loading = false;
        setTimeout(() => void this.router.navigate(['/agriculteur/produits']), 1500);
      },
      error: (err) => {
        this.success = false;
        this.message = err?.error?.message ?? 'Une erreur est survenue.';
        this.loading = false;
      },
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    this.imageError = '';
    this.message = '';
    this.imageFile = null;
    this.imagePreview = '';
    this.imageFileName = '';
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.imageError = 'Choisissez une image au format JPG, PNG ou WEBP.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.imageError = 'La photo ne doit pas dépasser 5 Mo.';
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        this.imageError = 'Impossible de lire cette image. Essayez un autre fichier.';
        input.value = '';
        return;
      }

      this.imageFile = file;
      this.imageFileName = file.name;
      this.imagePreview = reader.result;
    };
    reader.onerror = () => {
      this.imageError = 'Impossible de lire cette image. Essayez un autre fichier.';
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  removeImage(input: HTMLInputElement): void {
    input.value = '';
    this.imageFile = null;
    this.imagePreview = '';
    this.imageFileName = '';
    this.imageError = '';
  }
}
