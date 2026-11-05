import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';

@Component({
  selector: 'app-espace-agriculteur',
  standalone: true,
  imports: [RouterLink, FarmerShellComponent],
  templateUrl: './espace-agriculteur.html',
  styleUrl: './espace-agriculteur.scss',
})
export class EspaceAgriculteurComponent {
  recentOrders = [
    { product: 'Oignons violets', client: 'Fatou S.', kind: 'Commerçant', quantity: '50 kg', status: 'En attente', tone: 'orange' },
    { product: 'Mangues', client: 'Awa D.', kind: 'Consommateur', quantity: '20 kg', status: 'Confirmée', tone: 'green' },
  ];
}
