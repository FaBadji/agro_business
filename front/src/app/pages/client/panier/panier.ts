import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { CartItem } from '../../../services/demo-marketplace.service';
import { ApiService, ApiProduit } from '../../../services/api.service';
import { imageUrl } from '../../../services/produit.mapper';

@Component({
  selector: 'app-panier',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent],
  templateUrl: './panier.html',
  styleUrl: './panier.scss',
})
export class PanierComponent implements OnInit {
  items: CartItem[] = [];
  orderMessage = '';
  orderError = '';
  loading = true;

  constructor(
    private readonly api: ApiService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // La route /client/panier est protégée par authGuard (app.routes.ts)
    this.chargerPanier();
  }

  /** GET /api/panier — panier + total venant de la base. */
  private chargerPanier(): void {
    this.api.panier().subscribe({
      next: (response) => {
        this.items = response.panier.produits.map((produit: ApiProduit) => ({
          produitId: produit.id,
          producteurId: produit.agriculteur?.id,
          name: produit.nom,
          unitPrice: Number(produit.prix),
          unitLabel: `${Number(produit.prix).toLocaleString('fr-FR')} FCFA / kg`,
          quantity: produit.pivot?.quantite ?? 1,
          image: imageUrl(produit),
        }));
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.orderError = 'Impossible de charger votre panier.';
        this.cdr.markForCheck();
      },
    });
  }

  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  get total(): number {
    return this.subtotal + this.deliveryFee;
  }

  get deliveryFee(): number {
    return new Set(this.items.map((item) => item.producteurId).filter((id) => id !== undefined)).size * 500;
  }

  /** PATCH /api/panier/produits/{id} — la quantité est enregistrée côté serveur. */
  changeQuantity(item: CartItem, delta: number): void {
    const nouvelleQuantite = Math.max(1, item.quantity + delta);
    item.quantity = nouvelleQuantite;

    if (!item.produitId) {
      return;
    }
    this.api.majQuantitePanier(item.produitId, nouvelleQuantite).subscribe({
      error: () => this.chargerPanier(),
    });
  }

  /** DELETE /api/panier/produits/{id} — supprime la ligne en base. */
  removeItem(item: CartItem): void {
    if (!item.produitId) {
      const index = this.items.indexOf(item);
      if (index >= 0) this.items.splice(index, 1);
      return;
    }
    this.api.supprimerDuPanier(item.produitId).subscribe({
      next: () => this.chargerPanier(),
      error: () => this.chargerPanier(),
    });
  }

  formatPrice(amount: number): string {
    return `${amount.toLocaleString('fr-FR')} FCFA`;
  }

  /** POST /api/commandes — transforme le panier en commande enregistrée. */
  placeOrder(): void {
    if (this.items.length === 0) {
      return;
    }
    this.orderError = '';
    this.api.passerCommande().subscribe({
      next: (commande) => {
        const nombreCommandes = commande.commandes.length;
        const messageCommande = nombreCommandes > 1
          ? `${nombreCommandes} commandes ont été créées`
          : `Votre commande n°${commande.commandes[0]?.id} a été enregistrée`;
        this.orderMessage = `${messageCommande}. Redirection vers vos commandes…`;
        // Le serveur a vidé le panier ; on le recharge pour mettre l'affichage à jour
        this.chargerPanier();
        this.cdr.markForCheck();
        setTimeout(() => void this.router.navigate(['/client/commandes']), 1500);
      },
      error: (error) => {
        this.orderError = error.error?.message ?? 'Impossible d\'enregistrer la commande.';
        this.cdr.markForCheck();
      },
    });
  }
}
