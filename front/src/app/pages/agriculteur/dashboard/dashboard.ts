import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { ProduitService } from '../../../services/produit';
import { CommandeService } from '../../../services/commande';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  imports: [RouterLink, CommonModule],
})
export class DashboardComponent implements OnInit {
  userName = '';
  stats = { produits: 0, commandes: 0, revenus: 0, alertes: 0 };
  dernieresCommandes: any[] = [];

  constructor(
    private auth: AuthService,
    private produitSvc: ProduitService,
    private commandeSvc: CommandeService
  ) {}

  ngOnInit() {
    const user = this.auth.getUser();
    if (user) this.userName = `${user.prenom} ${user.nom}`;

    this.produitSvc.mesProduits().subscribe((produits: any) => {
      const liste = produits?.data ?? produits ?? [];
      this.stats.produits = liste.length;
      this.stats.alertes = liste.filter((p: any) => p.quantite < 10).length;
    });

    this.commandeSvc.commandesRecues().subscribe((commandes: any) => {
      const liste = commandes?.data ?? commandes ?? [];
      this.stats.commandes = liste.length;
      this.stats.revenus = liste
        .filter((c: any) => c.statut === 'acceptee' || c.statut === 'livree')
        .reduce((sum: number, c: any) => sum + Number(c.total), 0);

      this.dernieresCommandes = liste.slice(0, 5).map((c: any) => ({
        id: c.id,
        produit: c.produits?.[0]?.nom ?? 'Produit',
        client: `${c.client?.prenom ?? ''} ${c.client?.nom?.[0] ?? ''}.`,
        type: c.client?.role?.nom === 'agriculteur' ? 'Commerçant' : 'Consommateur',
        quantite: `${c.produits?.[0]?.pivot?.quantite ?? 0} kg`,
        statut: c.statut,
      }));
    });
  }
}
