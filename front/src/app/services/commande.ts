import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

export interface FarmerOrder {
  id: number;
  total: number;
  statut: string;
  created_at: string;
  client: { prenom: string; nom: string; role: { nom: string } };
  produits: Array<{ nom: string; pivot: { quantite: number } }>;
}

@Injectable({ providedIn: 'root' })
export class CommandeService {
  private readonly orders: FarmerOrder[] = [
    { id: 125, total: 4100, statut: 'en_attente', created_at: '2026-11-04T09:00:00.000Z', client: { prenom: 'Awa', nom: 'Diop', role: { nom: 'client' } }, produits: [{ nom: 'Oignons violets', pivot: { quantite: 8 } }] },
    { id: 124, total: 2800, statut: 'acceptee', created_at: '2026-11-03T11:30:00.000Z', client: { prenom: 'Moussa', nom: 'Fall', role: { nom: 'commercant' } }, produits: [{ nom: 'Mangues', pivot: { quantite: 4 } }] },
    { id: 123, total: 1500, statut: 'livree', created_at: '2026-11-01T14:15:00.000Z', client: { prenom: 'Fatou', nom: 'Sow', role: { nom: 'client' } }, produits: [{ nom: 'Oignons violets', pivot: { quantite: 3 } }] },
  ];

  commandesRecues(): Observable<{ data: FarmerOrder[] }> {
    return of({ data: this.orders });
  }

  updateStatut(id: number, statut: string): Observable<FarmerOrder> {
    const order = this.orders.find((item) => item.id === id);
    if (!order) {
      return throwError(() => new Error('Commande introuvable.'));
    }
    order.statut = statut;
    return of(order);
  }
}
