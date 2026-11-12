import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { ProduitService } from '../../../services/produit';
import { CommandeService, FarmerOrder } from '../../../services/commande';

interface ResumeCommande {
  id: number;
  produit: string;
  client: string;
  type: string;
  quantite: string;
  statut: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  imports: [RouterLink, CommonModule],
})
export class DashboardComponent implements OnInit {
  userName = '';
  stats = { produits: 0, commandes: 0, revenus: 0, alertes: 0 };
  dernieresCommandes: ResumeCommande[] = [];
  commandesLoading = true;
  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly produitSvc: ProduitService,
    private readonly commandeSvc: CommandeService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const user = this.auth.getUser();
    if (user) this.userName = `${user.prenom} ${user.nom}`;

    this.produitSvc.mesProduits().subscribe({
      next: ({ data }) => {
        this.stats.produits = data.length;
        this.stats.alertes = data.filter((produit) => produit.quantite < 10).length;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de charger vos produits.';
        this.cdr.markForCheck();
      },
    });

    this.commandeSvc.commandesRecues().subscribe({
      next: ({ data }) => {
        this.commandesLoading = false;
        this.stats.commandes = data.length;
        this.stats.revenus = data
          .filter((commande) => commande.statut === 'acceptee' || commande.statut === 'livree')
          .reduce((sum, commande) => sum + Number(commande.total), 0);

        this.dernieresCommandes = data.slice(0, 5).map((commande) => this.resumeCommande(commande));
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de charger vos commandes.';
        this.commandesLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private resumeCommande(commande: FarmerOrder): ResumeCommande {
    const produits = commande.produits ?? [];
    const quantite = produits.reduce((total, produit) => total + (produit.pivot?.quantite ?? 0), 0);
    return {
      id: commande.id,
      produit: produits.map((produit) => produit.nom).join(', ') || 'Produit',
      client: `${commande.client?.prenom ?? ''} ${commande.client?.nom?.[0] ?? ''}.`.trim(),
      type: 'Client',
      quantite: `${quantite} kg`,
      statut: commande.statut,
    };
  }
}
