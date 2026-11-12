import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientOrder } from '../../../services/demo-marketplace.service';
import { ApiService, ApiCommande } from '../../../services/api.service';

type OrderFilter = 'Toutes' | 'En attente' | 'Acceptées' | 'Livrées' | 'Refusées';

/** Traduit un statut Laravel en libellé affiché à l'écran. */
const STATUTS: Record<string, ClientOrder['status']> = {
  en_attente: 'En attente',
  acceptee: 'Acceptée',
  livree: 'Livrée',
  refusee: 'Refusée',
};

@Component({
  selector: 'app-commandes',
  standalone: true,
  imports: [ClientHeaderComponent],
  templateUrl: './commandes.html',
  styleUrl: './commandes.scss',
})
export class CommandesComponent implements OnInit {
  filters: OrderFilter[] = ['Toutes', 'En attente', 'Acceptées', 'Livrées', 'Refusées'];
  activeFilter: OrderFilter = 'Toutes';
  selectedOrder: ClientOrder | null = null;
  orders: ClientOrder[] = [];
  loading = true;
  loadError = '';

  constructor(private readonly api: ApiService, private readonly cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // La route /client/commandes est protégée par authGuard (app.routes.ts)
    this.chargerCommandes();
  }

  /** GET /api/commandes — commandes du client connecté. */
  private chargerCommandes(): void {
    this.api.commandes().subscribe({
      next: (commandes: ApiCommande[]) => {
        this.orders = commandes.map((commande) => ({
          reference: `#CMD-${commande.id}`,
          date: commande.created_at
            ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(commande.created_at))
            : '',
          status: STATUTS[commande.statut] ?? 'En attente',
          amount: `${Number(commande.total).toLocaleString('fr-FR')} FCFA`,
          items: (commande.produits ?? []).map((produit) => produit.nom).join(', ') || '—',
        }));
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'Impossible de charger vos commandes. Vérifiez que le serveur backend est démarré.';
        this.cdr.markForCheck();
      },
    });
  }

  get visibleOrders(): ClientOrder[] {
    if (this.activeFilter === 'En attente') return this.orders.filter((order) => order.status === 'En attente');
    if (this.activeFilter === 'Acceptées') return this.orders.filter((order) => order.status === 'Acceptée');
    if (this.activeFilter === 'Livrées') return this.orders.filter((order) => order.status === 'Livrée');
    if (this.activeFilter === 'Refusées') return this.orders.filter((order) => order.status === 'Refusée');
    return this.orders;
  }

  setFilter(filter: OrderFilter): void {
    this.activeFilter = filter;
  }

  toggleDetails(order: ClientOrder): void {
    this.selectedOrder = this.selectedOrder === order ? null : order;
  }
}
