import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiCommande, ApiCommandeStatut, ApiService } from './api.service';

export type FarmerOrder = ApiCommande;

@Injectable({ providedIn: 'root' })
export class CommandeService {
  constructor(private readonly api: ApiService) {}

  commandesRecues(): Observable<{ data: FarmerOrder[] }> {
    return this.api.commandesRecues().pipe(map((commandes) => ({ data: commandes })));
  }

  updateStatut(id: number, statut: ApiCommandeStatut): Observable<FarmerOrder> {
    return this.api.modifierStatutCommande(id, statut);
  }
}
