import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FarmerProductInput, ProduitService } from '../../../services/produit';

@Component({
  selector: 'app-ajouter-produit',
  templateUrl: './ajouter-produit.html',
  imports: [RouterLink, FormsModule, CommonModule],
})
export class AjouterProduitComponent implements OnInit {
  categories: Array<{ id: number; nom: string }> = [];
  categoriesLoading = true;
  loading = false;
  message = '';
  success = false;
  imagePreview = '';
  imageError = '';
  imageLoading = false;
  imageFileName = '';
  private imageFile: File | null = null;
  private imageDejaEnregistree = false;
  supprimerImage = false;
  editingProductId: number | null = null;

  data = {
    nom: '',
    categorie_id: '',
    region: '',
    prix: null as number | null,
    quantite: null as number | null,
    type_vente: 'les_deux',
    statut: 'mure',
    description: '',
  };

  constructor(
    private readonly produitSvc: ProduitService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.produitSvc.categories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.categoriesLoading = false;
        if (categories.length === 0) {
          this.message = 'Aucune catégorie n’est disponible. Vérifiez les données du backend.';
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.message = 'Impossible de charger les catégories. Vérifiez que le backend est disponible.';
        this.categoriesLoading = false;
        this.cdr.markForCheck();
      },
    });

    this.route.queryParamMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isInteger(id) || id <= 0) {
        return;
      }

      this.editingProductId = id;
      this.loading = true;
      this.produitSvc.produit(id).subscribe({
        next: (produit) => {
          this.data = {
            nom: produit.nom,
            categorie_id: String(produit.categorie_id),
            region: produit.region,
            prix: produit.prix,
            quantite: produit.quantite,
            type_vente: produit.type_vente,
            statut: produit.statut,
            description: produit.description,
          };
          this.imagePreview = produit.imageUrl;
          this.imageFileName = produit.imageUrl ? 'Photo enregistrée' : '';
          this.imageDejaEnregistree = Boolean(produit.imageUrl);
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.message = 'Impossible de charger ce produit. Il a peut-être été supprimé.';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
    });
  }

  soumettre() {
    this.loading = true;
    this.message = '';
    const payload: FarmerProductInput = {
      ...this.data,
      image: this.imageFile,
      supprimer_image: this.supprimerImage,
    };
    const requete = this.editingProductId
      ? this.produitSvc.modifier(this.editingProductId, payload)
      : this.produitSvc.creer(payload);

    requete.subscribe({
      next: () => {
        this.success = true;
        this.message = this.editingProductId
          ? 'Produit modifié avec succès !'
          : 'Produit ajouté avec succès !';
        this.loading = false;
        this.cdr.markForCheck();
        setTimeout(() => void this.router.navigate(['/agriculteur/produits']), 1500);
      },
      error: (err) => {
        this.success = false;
        const messages = err?.error?.errors
          ? Object.values(err.error.errors as Record<string, string[]>).flat().join(' ')
          : '';
        this.message = messages || err?.error?.message || 'Impossible d’enregistrer le produit.';
        this.loading = false;
        this.cdr.markForCheck();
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
    this.supprimerImage = this.imageDejaEnregistree;
    this.imageDejaEnregistree = false;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    if (!allowedTypes.includes(file.type.toLowerCase()) && !allowedExtensions.includes(extension ?? '')) {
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
    this.imageLoading = true;
    reader.onload = () => {
      this.imageLoading = false;
      this.cdr.markForCheck();
      if (typeof reader.result !== 'string') {
        this.imageError = 'Impossible de lire cette image. Essayez un autre fichier.';
        input.value = '';
        return;
      }

      this.imageFile = file;
      this.supprimerImage = false;
      this.imageFileName = file.name;
      this.imagePreview = reader.result;
    };
    reader.onerror = () => {
      this.imageLoading = false;
      this.cdr.markForCheck();
      this.imageError = 'Impossible de lire cette image. Essayez un autre fichier.';
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  removeImage(input: HTMLInputElement): void {
    input.value = '';
    this.imageFile = null;
    this.imageLoading = false;
    this.imagePreview = '';
    this.imageFileName = '';
    this.imageError = '';
    this.supprimerImage = this.imageDejaEnregistree;
    this.imageDejaEnregistree = false;
  }
}
