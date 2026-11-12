import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiCommandeStatut } from '../../../services/api.service';
import { CommandeService } from '../../../services/commande';
import { FarmerProduct, ProduitService } from '../../../services/produit';

type LotState = 'En ligne' | 'Stock faible' | 'Indisponible';
type LotFilter = 'Tous les produits' | LotState;

interface LotVente {
  id: number;
  name: string;
  sold: number;
  remaining: number;
  price: number;
  state: LotState;
}

@Component({
  selector: 'app-details-vente',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './details-vente.html',
})
export class DetailsVenteComponent implements OnInit {
  readonly filters: LotFilter[] = ['Tous les produits', 'En ligne', 'Stock faible', 'Indisponible'];
  activeFilter: LotFilter = 'Tous les produits';
  searchTerm = '';
  loading = true;
  error = '';
  lots: LotVente[] = [];

  constructor(
    private readonly produitService: ProduitService,
    private readonly commandeService: CommandeService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    forkJoin({
      produits: this.produitService.mesProduits(),
      commandes: this.commandeService.commandesRecues(),
    }).subscribe({
      next: ({ produits, commandes }) => {
        const ventesParProduit = new Map<number, number>();
        for (const commande of commandes.data) {
          if (!this.estVenteConfirmee(commande.statut)) {
            continue;
          }
          for (const produit of commande.produits ?? []) {
            ventesParProduit.set(
              produit.id,
              (ventesParProduit.get(produit.id) ?? 0) + (produit.pivot?.quantite ?? 0),
            );
          }
        }

        this.lots = produits.data.map((produit) =>
          this.creerLot(produit, ventesParProduit.get(produit.id) ?? 0),
        );
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de charger les ventes et les stocks.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get filteredLots(): LotVente[] {
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    return this.lots.filter((lot) =>
      (this.activeFilter === 'Tous les produits' || lot.state === this.activeFilter)
      && (!query || lot.name.toLocaleLowerCase('fr').includes(query)),
    );
  }

  get totalSold(): number {
    return this.lots.reduce((total, lot) => total + lot.sold, 0);
  }

  get totalStock(): number {
    return this.lots.reduce((total, lot) => total + lot.remaining, 0);
  }

  get revenue(): number {
    return this.lots.reduce((total, lot) => total + lot.sold * lot.price, 0);
  }

  getLotCount(filter: LotFilter): number {
    return filter === 'Tous les produits' ? this.lots.length : this.lots.filter((lot) => lot.state === filter).length;
  }

  private creerLot(produit: FarmerProduct, sold: number): LotVente {
    const state: LotState = produit.quantite === 0
      ? 'Indisponible'
      : produit.quantite < 10
        ? 'Stock faible'
        : 'En ligne';

    return {
      id: produit.id,
      name: produit.nom,
      sold,
      remaining: produit.quantite,
      price: produit.prix,
      state,
    };
  }

  private estVenteConfirmee(statut: ApiCommandeStatut): boolean {
    return statut === 'acceptee' || statut === 'livree';
  }
}
