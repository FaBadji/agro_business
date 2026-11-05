import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

export interface FarmerCategory {
  id: number;
  nom: string;
}

export interface FarmerProduct {
  id: number;
  nom: string;
  categorie_id: number;
  region: string;
  prix: number;
  quantite: number;
  quantite_initiale: number;
  type_vente: string;
  statut: string;
  description: string;
  imageUrl?: string;
}

export interface FarmerProductInput {
  nom: string;
  categorie_id: number | string;
  region: string;
  prix: number | null;
  quantite: number | null;
  type_vente: string;
  statut: string;
  description: string;
  imageUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ProduitService {
  private readonly categoryList: FarmerCategory[] = [
    { id: 1, nom: 'Légumes' },
    { id: 2, nom: 'Fruits' },
    { id: 3, nom: 'Céréales' },
    { id: 4, nom: 'Tubercules' },
    { id: 5, nom: 'Épices' },
  ];

  private products: FarmerProduct[] = [
    { id: 1, nom: 'Oignons violets', categorie_id: 1, region: 'Thiès', prix: 500, quantite: 18, quantite_initiale: 50, type_vente: 'les_deux', statut: 'mure', description: 'Oignons frais du terroir.' },
    { id: 2, nom: 'Mangues', categorie_id: 2, region: 'Thiès', prix: 800, quantite: 2, quantite_initiale: 20, type_vente: 'detail', statut: 'mure', description: 'Mangues locales de saison.' },
    { id: 3, nom: 'Mil local', categorie_id: 3, region: 'Diourbel', prix: 300, quantite: 0, quantite_initiale: 100, type_vente: 'gros', statut: 'mure', description: 'Mil récolté localement.' },
  ];

  mesProduits(): Observable<{ data: FarmerProduct[] }> {
    return of({ data: this.products });
  }

  creer(data: FarmerProductInput): Observable<FarmerProduct> {
    const product: FarmerProduct = {
      ...data,
      id: Math.max(0, ...this.products.map((item) => item.id)) + 1,
      categorie_id: Number(data.categorie_id),
      prix: Number(data.prix ?? 0),
      quantite: Number(data.quantite ?? 0),
      quantite_initiale: Number(data.quantite ?? 0),
    };
    this.products = [...this.products, product];
    return of(product);
  }

  modifier(id: number, data: FarmerProductInput): Observable<FarmerProduct> {
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      return throwError(() => new Error('Produit introuvable.'));
    }

    Object.assign(product, {
      ...data,
      categorie_id: Number(data.categorie_id),
      prix: Number(data.prix ?? 0),
      quantite: Number(data.quantite ?? 0),
    });
    return of(product);
  }

  supprimer(id: number): Observable<void> {
    if (!this.products.some((item) => item.id === id)) {
      return throwError(() => new Error('Produit introuvable.'));
    }
    this.products = this.products.filter((item) => item.id !== id);
    return of(void 0);
  }

  categories(): Observable<FarmerCategory[]> {
    return of(this.categoryList);
  }
}
