import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommandeService } from '../../../services/commande';

@Component({
  selector: 'app-commandes',
  templateUrl: './commandes.html',
  imports: [CommonModule],
})
export class CommandesComponent implements OnInit {
  commandes: any[] = [];
  filtreCourant = 'tous';

  filtres = [
    { label: 'Toutes', value: 'tous' },
    { label: 'En attente', value: 'en_attente' },
    { label: 'Acceptées', value: 'acceptee' },
    { label: 'Refusées', value: 'refusee' },
    { label: 'Livrées', value: 'livree' },
  ];

  constructor(private commandeSvc: CommandeService) {}

  ngOnInit() {
    this.commandeSvc.commandesRecues().subscribe((res: any) => {
      this.commandes = res?.data ?? res ?? [];
    });
  }

  get commandesFiltrees() {
    if (this.filtreCourant === 'tous') return this.commandes;
    return this.commandes.filter(c => c.statut === this.filtreCourant);
  }

  changerStatut(commande: any, statut: string) {
    this.commandeSvc.updateStatut(commande.id, statut).subscribe(() => {
      commande.statut = statut;
    });
  }

  statutLabel(statut: string): string {
    const map: Record<string, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      refusee: 'Refusée',
      livree: 'Livrée',
    };
    return map[statut] ?? statut;
  }
}
