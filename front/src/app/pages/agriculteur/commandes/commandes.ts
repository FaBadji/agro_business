import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiCommande, ApiCommandeStatut } from '../../../services/api.service';
import { CommandeService } from '../../../services/commande';

@Component({
  selector: 'app-commandes',
  templateUrl: './commandes.html',
  imports: [CommonModule],
})
export class CommandesComponent implements OnInit {
  commandes: ApiCommande[] = [];
  filtreCourant = 'tous';
  loading = true;
  error = '';
  updatingOrderId: number | null = null;
  actionError = '';

  filtres = [
    { label: 'Toutes', value: 'tous' },
    { label: 'En attente', value: 'en_attente' },
    { label: 'Acceptées', value: 'acceptee' },
    { label: 'Livrées', value: 'livree' },
    { label: 'Refusées', value: 'refusee' },
  ];

  constructor(private commandeSvc: CommandeService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.commandeSvc.commandesRecues().subscribe({
      next: ({ data }) => {
        this.commandes = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de charger les commandes reçues.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get commandesFiltrees() {
    if (this.filtreCourant === 'tous') return this.commandes;
    return this.commandes.filter(c => c.statut === this.filtreCourant);
  }

  changerStatut(commande: ApiCommande, statut: ApiCommandeStatut): void {
    this.updatingOrderId = commande.id;
    this.actionError = '';
    this.commandeSvc.updateStatut(commande.id, statut).subscribe({
      next: (commandeMiseAJour) => {
        commande.statut = commandeMiseAJour.statut;
        this.updatingOrderId = null;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.actionError = error.error?.message ?? 'Impossible de mettre à jour le statut de la commande.';
        this.updatingOrderId = null;
        this.cdr.markForCheck();
      },
    });
  }

  quantiteTotale(commande: ApiCommande): number {
    return (commande.produits ?? []).reduce(
      (total, produit) => total + (produit.pivot?.quantite ?? 0),
      0,
    );
  }

  nomsProduits(commande: ApiCommande): string {
    return (commande.produits ?? []).map((produit) => produit.nom).join(', ') || 'Produit';
  }

  statutLabel(statut: ApiCommandeStatut): string {
    const map: Record<ApiCommandeStatut, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      livree: 'Livrée',
      refusee: 'Refusée',
    };
    return map[statut] ?? statut;
  }
}
