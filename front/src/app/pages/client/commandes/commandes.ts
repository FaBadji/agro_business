import { Component } from '@angular/core';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientOrder, DemoMarketplaceService } from '../../../services/demo-marketplace.service';
type OrderFilter = 'Toutes' | 'En cours' | 'Livrées' | 'Annulées';

@Component({
  selector: 'app-commandes',
  standalone: true,
  imports: [ClientHeaderComponent],
  templateUrl: './commandes.html',
  styleUrl: './commandes.scss',
})
export class CommandesComponent {
  filters: OrderFilter[] = ['Toutes', 'En cours', 'Livrées', 'Annulées'];
  activeFilter: OrderFilter = 'Toutes';
  selectedOrder: ClientOrder | null = null;

  constructor(private readonly marketplace: DemoMarketplaceService) {}

  get orders(): ClientOrder[] {
    return this.marketplace.clientOrders;
  }

  get visibleOrders() {
    if (this.activeFilter === 'En cours') return this.orders.filter((order) => order.status === 'En cours de livraison');
    if (this.activeFilter === 'Livrées') return this.orders.filter((order) => order.status === 'Livrée');
    if (this.activeFilter === 'Annulées') return this.orders.filter((order) => order.status === 'Annulée');
    return this.orders;
  }

  setFilter(filter: OrderFilter): void {
    this.activeFilter = filter;
  }

  toggleDetails(order: ClientOrder): void {
    this.selectedOrder = this.selectedOrder === order ? null : order;
  }
}
