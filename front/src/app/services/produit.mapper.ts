import { API_BASE_URL, ApiProduit } from './api.service';
import { MarketplaceProduct } from './demo-marketplace.service';

/** Image affichée quand un produit n'a pas de photo en base. */
export const IMAGE_PRODUIT_DEFAUT = '/assets/maquette/tomate.jpg';

/**
 * Résout l'URL d'une image de produit :
 * - URL absolue → utilisée telle quelle
 * - chemin relatif → préfixé par l'URL du backend (stockage Laravel)
 * - vide → image par défaut
 */
export function imageUrl(produit: Pick<ApiProduit, 'image'>): string {
  const image = produit.image?.trim();
  if (image) {
    return image.startsWith('http') ? image : `${API_BASE_URL}/storage/${image}`;
  }
  return IMAGE_PRODUIT_DEFAUT;
}

/**
 * Convertit un produit renvoyé par l'API Laravel en produit affichable
 * par les composants client (cartes, fiche détaillée, etc.).
 */
export function produitApiVersClient(produit: ApiProduit): MarketplaceProduct {
  const agriculteur = produit.agriculteur;
  const enPromotion = produit.en_promotion === true && produit.prix_original != null;

  return {
    id: produit.id,
    name: produit.nom,
    category: produit.categorie?.nom ?? 'Autres',
    // En promotion : le prix affiché barré est le prix d'origine, le prix courant est la promo.
    price: enPromotion ? Number(produit.prix_original) : Number(produit.prix),
    promotionPrice: enPromotion ? Number(produit.prix) : undefined,
    unit: 'kg',
    image: imageUrl(produit),
    producer: agriculteur
      ? `${agriculteur.prenom ?? ''} ${agriculteur.nom}`.trim() || 'Producteur local'
      : 'Producteur local',
  };
}
