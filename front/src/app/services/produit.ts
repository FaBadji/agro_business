import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiCategorie, ApiProduit, ApiProduitPayload, ApiService } from './api.service';
import { imageUrl as resolveImageUrl } from './produit.mapper';

export interface FarmerCategory {
  id: number;
  nom: string;
}

export interface FarmerProduct {
  id: number;
  nom: string;
  categorie_id: number;
  categorie: string;
  region: string;
  prix: number;
  quantite: number;
  type_vente: string;
  statut: string;
  description: string;
  imageUrl: string;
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
  image?: File | null;
  supprimer_image?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProduitService {
  constructor(private readonly api: ApiService) {}

  mesProduits(): Observable<{ data: FarmerProduct[] }> {
    return this.api.mesProduits().pipe(
      map((produits) => ({ data: produits.map((produit) => this.mapProduit(produit)) })),
    );
  }

  produit(id: number): Observable<FarmerProduct> {
    return this.api.monProduit(id).pipe(map((produit) => this.mapProduit(produit)));
  }

  creer(data: FarmerProductInput): Observable<FarmerProduct> {
    return this.api.creerProduit(this.toPayload(data)).pipe(map((produit) => this.mapProduit(produit)));
  }

  modifier(id: number, data: FarmerProductInput): Observable<FarmerProduct> {
    return this.api.modifierProduit(id, this.toPayload(data)).pipe(map((produit) => this.mapProduit(produit)));
  }

  supprimer(id: number): Observable<void> {
    return this.api.supprimerProduit(id).pipe(map(() => undefined));
  }

  categories(): Observable<FarmerCategory[]> {
    return this.api.categories().pipe(
      map((categories: ApiCategorie[]) => categories.map(({ id, nom }) => ({ id, nom }))),
    );
  }

  private toPayload(data: FarmerProductInput): ApiProduitPayload {
    return {
      nom: data.nom.trim(),
      categorie_id: Number(data.categorie_id),
      description: data.description.trim() || undefined,
      prix: Number(data.prix),
      quantite: Number(data.quantite),
      region: data.region.trim() || undefined,
      type_vente: data.type_vente,
      statut: data.statut,
      image: data.image,
      supprimer_image: data.supprimer_image,
    };
  }

  private mapProduit(produit: ApiProduit): FarmerProduct {
    return {
      id: produit.id,
      nom: produit.nom,
      categorie_id: produit.categorie_id ?? produit.categorie?.id ?? 0,
      categorie: produit.categorie?.nom ?? 'Autres',
      region: produit.region ?? '',
      prix: Number(produit.prix),
      quantite: produit.quantite,
      type_vente: produit.type_vente ?? 'les_deux',
      statut: produit.statut ?? 'mure',
      description: produit.description ?? '',
      imageUrl: resolveImageUrl(produit),
    };
  }
}
