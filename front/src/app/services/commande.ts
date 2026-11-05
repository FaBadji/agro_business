import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';

const API = 'http://localhost:8000/api';

@Injectable({ providedIn: 'root' })
export class CommandeService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  commandesRecues() {
    return this.http.get<any[]>(`${API}/commandes/recues`, { headers: this.headers() });
  }

  updateStatut(id: number, statut: string) {
    return this.http.patch(`${API}/commandes/${id}/statut`, { statut }, { headers: this.headers() });
  }
}
