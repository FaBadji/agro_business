import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';

const API = 'http://localhost:8000/api';

@Injectable({ providedIn: 'root' })
export class ProduitService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  mesProduits() {
    return this.http.get<any[]>(`${API}/mes-produits`, { headers: this.headers() });
  }

  creer(data: any) {
    return this.http.post(`${API}/produits`, data, { headers: this.headers() });
  }

  modifier(id: number, data: any) {
    return this.http.put(`${API}/produits/${id}`, data, { headers: this.headers() });
  }

  supprimer(id: number) {
    return this.http.delete(`${API}/produits/${id}`, { headers: this.headers() });
  }

  categories() {
    return this.http.get<any[]>(`${API}/categories`);
  }
}
