import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';

type OrderState = 'Nouvelle' | 'Confirmée' | 'Terminée' | 'Annulée';
type OrderTab = 'Toutes' | 'Nouvelles' | 'Acceptées' | 'Terminées' | 'Annulées';

@Component({
  selector: 'app-commandes-agriculteur',
  standalone: true,
  imports: [RouterLink, FarmerShellComponent],
  templateUrl: './commandes-agriculteur.html',
  styleUrl: './commandes-agriculteur.scss',
})
export class CommandesAgriculteurComponent {
  tabs: OrderTab[] = ['Toutes', 'Nouvelles', 'Acceptées', 'Terminées', 'Annulées'];
  activeTab: OrderTab = 'Toutes';
  showHelp = false;

  orders: Array<{ product: string; client: string; clientImage: string; type: string; quantity: string; state: OrderState }> = [
    { product: 'Oignons violets', client: 'Fatou S.', clientImage: 'assets/profil/6183e.png', type: 'Commerçant', quantity: '50 kg', state: 'Nouvelle' },
    { product: 'Mangues', client: 'Awa D.', clientImage: 'assets/profil/314be.png', type: 'Consommateur', quantity: '20 kg', state: 'Confirmée' },
  ];

  get filteredOrders() {
    if (this.activeTab === 'Nouvelles') return this.orders.filter((order) => order.state === 'Nouvelle');
    if (this.activeTab === 'Acceptées') return this.orders.filter((order) => order.state === 'Confirmée');
    if (this.activeTab === 'Terminées') return this.orders.filter((order) => order.state === 'Terminée');
    if (this.activeTab === 'Annulées') return this.orders.filter((order) => order.state === 'Annulée');
    return this.orders;
  }

  setTab(tab: OrderTab): void {
    this.activeTab = tab;
  }

  get pendingCount(): number {
    return this.orders.filter((order) => order.state === 'Nouvelle').length;
  }

  get acceptedCount(): number {
    return this.orders.filter((order) => order.state === 'Confirmée').length;
  }

  accept(order: (typeof this.orders)[number]): void {
    order.state = 'Confirmée';
  }

  refuse(order: (typeof this.orders)[number]): void {
    order.state = 'Annulée';
  }
}
