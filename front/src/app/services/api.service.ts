import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

/** URL de base de l'API Laravel (sans le /api final). */
export const API_BASE_URL = 'http://localhost:8000';
/** URL de l'API utilisée par tous les services. */
export const API_URL = `${API_BASE_URL}/api`;

/** Utilisateur renvoyé par l'API Laravel (Sanctum). */
export interface ApiUser {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  adresse?: string | null;
  role?: ApiRole | null;
}

export interface ApiRole {
  id: number;
  nom: string;
}

export interface ApiCategorie {
  id: number;
  nom: string;
  description?: string | null;
}

export interface ApiProduit {
  id: number;
  nom: string;
  categorie_id?: number;
  description?: string | null;
  prix: number | string;
  quantite: number;
  region?: string | null;
  image?: string | null;
  type_vente?: string;
  statut?: string;
  categorie?: ApiCategorie | null;
  agriculteur?: { id: number; nom: string; prenom: string } | null;
  /** Ligne de panier : quantité choisie par le client. */
  pivot?: { quantite: number };
}

/** Réponse de GET /api/panier : panier + total. */
export interface ApiPanierResponse {
  panier: { produits: ApiProduit[] };
  total: number;
}

/** Statuts possibles d'une commande (côté Laravel). */
export type ApiCommandeStatut = 'en_attente' | 'acceptee' | 'refusee' | 'livree';

export interface ApiCommande {
  id: number;
  total: number | string;
  statut: ApiCommandeStatut;
  created_at?: string;
  client?: ApiUser;
  produits?: Array<ApiProduit & { pivot?: { quantite: number; prix_unitaire?: number | string } }>;
}

export interface ApiNotification {
  id: number;
  titre: string;
  message: string;
  lu: boolean;
  type: string;
  created_at?: string;
}

export interface ApiProduitPayload {
  nom: string;
  categorie_id: number;
  description?: string;
  prix: number;
  quantite: number;
  region?: string;
  type_vente: string;
  statut: string;
  image?: File | null;
  supprimer_image?: boolean;
}

/**
 * Point d'entrée unique vers l'API Laravel.
 * Toutes les pages passent par ce service pour communiquer avec le backend.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly panierCount = new BehaviorSubject(0);
  readonly panierCount$ = this.panierCount.asObservable();

  setPanierCount(count: number): void {
    this.panierCount.next(count);
  }

  // ---------- Authentification ----------

  /** POST /api/login — renvoie l'utilisateur + le token Sanctum. */
  login(telephone: string, password: string): Observable<{ user: ApiUser; token: string }> {
    return this.http.post<{ user: ApiUser; token: string }>(`${API_URL}/login`, {
      telephone,
      password,
    });
  }

  /** POST /api/register — crée le compte et renvoie l'utilisateur créé. */
  register(payload: {
    nom: string;
    prenom: string;
    telephone: string;
    adresse?: string;
    role?: string;
    password: string;
    password_confirmation: string;
  }): Observable<{ user: ApiUser }> {
    return this.http.post<{ user: ApiUser }>(`${API_URL}/register`, payload);
  }

  /** POST /api/logout — révoque le token Sanctum courant. */
  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${API_URL}/logout`, {});
  }

  /** GET /api/me — informations de l'utilisateur connecté. */
  me(): Observable<ApiUser> {
    return this.http.get<ApiUser>(`${API_URL}/me`);
  }

  /** PATCH /api/me — met à jour les informations modifiables du profil. */
  updateMe(payload: Pick<ApiUser, 'nom' | 'prenom' | 'adresse'>): Observable<ApiUser> {
    return this.http.patch<ApiUser>(`${API_URL}/me`, payload);
  }

  /** GET /api/roles — liste des rôles (formulaires d'inscription). */
  roles(): Observable<ApiRole[]> {
    return this.http.get<ApiRole[]>(`${API_URL}/roles`);
  }

  // ---------- Catalogue (page d'accueil) ----------

  /** GET /api/categories — catégories affichées sur l'accueil. */
  categories(): Observable<ApiCategorie[]> {
    return this.http.get<ApiCategorie[]>(`${API_URL}/categories`);
  }

  /** GET /api/produits — catalogue paginé (12 par page côté Laravel). */
  produits(): Observable<{ data: ApiProduit[] }> {
    return this.http.get<{ data: ApiProduit[] }>(`${API_URL}/produits`);
  }

  /** GET /api/produits/{id} — fiche détaillée d'un produit. */
  produit(id: number): Observable<ApiProduit> {
    return this.http.get<ApiProduit>(`${API_URL}/produits/${id}`);
  }

  /** GET /api/mes-produits — catalogue privé de l'agriculteur connecté. */
  mesProduits(): Observable<ApiProduit[]> {
    return this.http.get<ApiProduit[]>(`${API_URL}/mes-produits`);
  }

  /** GET /api/mes-produits/{id} — vérifie la propriété avant de charger un produit. */
  monProduit(id: number): Observable<ApiProduit> {
    return this.http.get<ApiProduit>(`${API_URL}/mes-produits/${id}`);
  }

  /** POST /api/produits — crée un produit, avec une image multipart facultative. */
  creerProduit(payload: ApiProduitPayload): Observable<ApiProduit> {
    return this.http.post<ApiProduit>(`${API_URL}/produits`, this.formulaireProduit(payload));
  }

  /** POST multipart + _method=PUT — met à jour un produit appartenant à l'agriculteur. */
  modifierProduit(id: number, payload: ApiProduitPayload): Observable<ApiProduit> {
    const body = this.formulaireProduit(payload);
    body.append('_method', 'PUT');
    return this.http.post<ApiProduit>(`${API_URL}/produits/${id}`, body);
  }

  /** DELETE /api/produits/{id} — supprime un produit appartenant à l'agriculteur. */
  supprimerProduit(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_URL}/produits/${id}`);
  }

  // ---------- Panier client ----------

  /** GET /api/panier — panier de l'utilisateur connecté. */
  panier(): Observable<ApiPanierResponse> {
    return this.http.get<ApiPanierResponse>(`${API_URL}/panier`).pipe(
      tap((response) => this.setPanierCount(response.panier.produits.length)),
    );
  }

  /** POST /api/panier/produits — ajoute (ou met à jour) un produit du panier. */
  ajouterAuPanier(produitId: number, quantite: number): Observable<ApiPanierResponse> {
    return this.http
      .post<ApiPanierResponse>(`${API_URL}/panier/produits`, { produit_id: produitId, quantite })
      .pipe(tap((response) => this.setPanierCount(response.panier.produits.length)));
  }

  /** PATCH /api/panier/produits/{id} — change la quantité d'une ligne. */
  majQuantitePanier(produitId: number, quantite: number): Observable<ApiPanierResponse> {
    return this.http
      .patch<ApiPanierResponse>(`${API_URL}/panier/produits/${produitId}`, { quantite })
      .pipe(tap((response) => this.setPanierCount(response.panier.produits.length)));
  }

  /** DELETE /api/panier/produits/{id} — retire une ligne du panier. */
  supprimerDuPanier(produitId: number): Observable<ApiPanierResponse> {
    return this.http
      .delete<ApiPanierResponse>(`${API_URL}/panier/produits/${produitId}`)
      .pipe(tap((response) => this.setPanierCount(response.panier.produits.length)));
  }

  // ---------- Commandes client ----------

  /** GET /api/commandes — les commandes du client connecté. */
  commandes(): Observable<ApiCommande[]> {
    return this.http.get<ApiCommande[]>(`${API_URL}/commandes`);
  }

  /** POST /api/commandes — crée une commande distincte pour chaque agriculteur du panier. */
  passerCommande(): Observable<{ commandes: ApiCommande[] }> {
    return this.http.post<{ commandes: ApiCommande[] }>(`${API_URL}/commandes`, {}).pipe(
      tap(() => this.setPanierCount(0)),
    );
  }

  /** GET /api/commandes/recues — commandes des produits de l'agriculteur connecté. */
  commandesRecues(): Observable<ApiCommande[]> {
    return this.http.get<ApiCommande[]>(`${API_URL}/commandes/recues`);
  }

  /** PATCH /api/commandes/{id}/statut — fait évoluer le statut d'une commande reçue. */
  modifierStatutCommande(id: number, statut: ApiCommandeStatut): Observable<ApiCommande> {
    return this.http.patch<ApiCommande>(`${API_URL}/commandes/${id}/statut`, { statut });
  }

  // ---------- Notifications ----------

  /** GET /api/notifications — notifications du compte connecté. */
  notifications(): Observable<{ data: ApiNotification[] }> {
    return this.http.get<{ data: ApiNotification[] }>(`${API_URL}/notifications`);
  }

  /** PATCH /api/notifications/{id}/lire — marque une notification comme lue. */
  marquerNotificationLue(id: number): Observable<ApiNotification> {
    return this.http.patch<ApiNotification>(`${API_URL}/notifications/${id}/lire`, {});
  }

  // ---------- Signalements ----------

  /** POST /api/signalements — signale un produit (client connecté). */
  signaler(payload: {
    produit_id: number;
    motif: string;
    description?: string;
  }): Observable<unknown> {
    return this.http.post(`${API_URL}/signalements`, payload);
  }

  private formulaireProduit(payload: ApiProduitPayload): FormData {
    const formData = new FormData();
    formData.append('nom', payload.nom);
    formData.append('categorie_id', String(payload.categorie_id));
    formData.append('description', payload.description ?? '');
    formData.append('prix', String(payload.prix));
    formData.append('quantite', String(payload.quantite));
    formData.append('region', payload.region ?? '');
    formData.append('type_vente', payload.type_vente);
    formData.append('statut', payload.statut);
    if (payload.image) {
      formData.append('image', payload.image);
    }
    if (payload.supprimer_image) {
      formData.append('supprimer_image', '1');
    }
    return formData;
  }
}
