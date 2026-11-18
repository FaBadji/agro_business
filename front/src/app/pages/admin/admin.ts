import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  API_BASE_URL,
  ApiService,
  type ApiCommande,
  type ApiCommandeStatut,
  type ApiCategorie,
  type ApiNotification,
  type ApiProduit,
  type ApiProduitPayload,
  type ApiRole,
  type ApiSignalement,
  type ApiStatistiques,
  type ApiUser,
} from '../../services/api.service';
import { AuthService } from '../../services/auth';

type AdminSection =
  | 'dashboard'
  | 'users'
  | 'products'
  | 'orders'
  | 'reports'
  | 'categories'
  | 'roles'
  | 'statistics'
  | 'settings'
  | 'profile';
type SettingsTab = 'Général' | 'Sécurité' | 'Notifications';

type AdminOrderStatut = 'Acceptée' | 'En attente' | 'Refusée' | 'Livrée';

/** Compte utilisateur affiché dans l'espace admin (issu de GET /api/admin/utilisateurs). */
interface AdminUser {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  adresse: string;
  roleId: number | null;
  role: string;
  statut: 'Actif' | 'Banni';
  createdAt: string;
}

/** Rôle affiché dans l'espace admin (issu de GET /api/roles). */
interface AdminRole {
  id: number;
  nom: string;
  description: string;
  userCount: number;
  builtIn: boolean;
}

/** Produit affiché dans l'espace admin (issu de GET /api/admin/produits). */
interface AdminProduct {
  id: number;
  nom: string;
  categorieId: number | null;
  categorie: string;
  description: string;
  prix: number;
  quantite: number;
  region: string;
  imageUrl: string;
}

/** Commande affichée dans l'espace admin (issu de GET /api/admin/commandes). */
interface AdminOrder {
  id: number;
  client: string;
  agriculteur: string;
  produits: string;
  montant: number;
  statut: AdminOrderStatut;
  date: string;
  heure: string;
  lignes: Array<{ nom: string; quantite: number; prixUnitaire: number }>;
}

/** Signalement affiché dans l'espace admin (issu de GET /api/admin/signalements). */
interface AdminReport {
  id: number;
  produit: string;
  signaleur: string;
  signale: string;
  motif: string;
  statut: 'En attente' | 'Traité';
  date: string;
}

/** Catégorie affichée dans l'espace admin (issue de GET /api/categories). */
interface AdminCategory {
  id: number;
  nom: string;
  description: string;
  produits: number;
}

/** Statuts système que l'administrateur ne peut ni renommer ni supprimer. */
const ROLES_SYSTEME = ['admin', 'agriculteur', 'client'];

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class AdminComponent implements OnInit {
  readonly navigation: { id: AdminSection; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { id: 'users', label: 'Utilisateurs', icon: 'users' },
    { id: 'products', label: 'Produits', icon: 'shield' },
    { id: 'orders', label: 'Commandes', icon: 'cart' },
    { id: 'reports', label: 'Signalements', icon: 'alert' },
    { id: 'categories', label: 'Catégories', icon: 'categories' },
    { id: 'roles', label: 'Rôles', icon: 'badge' },
    { id: 'statistics', label: 'Statistiques', icon: 'chart' },
    { id: 'settings', label: 'Paramètres', icon: 'settings' },
    { id: 'profile', label: 'Profil', icon: 'profile' },
  ];

  // Données chargées depuis le backend Laravel (Sanctum)
  users: AdminUser[] = [];
  roles: AdminRole[] = [];
  products: AdminProduct[] = [];
  orders: AdminOrder[] = [];
  reports: AdminReport[] = [];
  categories: AdminCategory[] = [];
  apiNotifications: ApiNotification[] = [];

  /** Indicateurs globaux issus de GET /api/admin/statistiques. */
  stats: ApiStatistiques | null = null;
  /** Indique qu'un (re)chargement global est en cours. */
  chargement = true;
  /** Message d'erreur réseau affiché sur le tableau de bord. */
  erreurApi = '';

  activeSection: AdminSection = 'dashboard';
  selectedUser: AdminUser | null = null;
  selectedProduct: AdminProduct | null = null;
  searchTerm = '';
  roleFilter = '';
  showFilters = false;
  showAddUser = false;
  showNotifications = false;
  showAccountMenu = false;
  addUserError = '';
  currentPage = 1;
  pageSize = 10;
  detailsTab: 'Informations' | 'Commandes' | 'Signalements' = 'Informations';
  newUser = this.emptyUser();
  roleSearchTerm = '';
  roleView: 'list' | 'form' = 'list';
  roleDraft: AdminRole = this.emptyRole();
  roleError = '';
  productSearchTerm = '';
  productStatusFilter = '';
  productCategoryFilter = '';
  productPage = 1;
  productPageSize = 10;
  showProductForm = false;
  productError = '';
  productDraft = this.emptyProduct();
  productImageFile: File | null = null;
  editingProductId: number | null = null;
  orderSearchTerm = '';
  orderViewFilter = '';
  orderStatusFilter = '';
  orderDateFilter = '';
  orderPage = 1;
  orderPageSize = 10;
  selectedOrder: AdminOrder | null = null;
  reportSearchTerm = '';
  reportStatusFilter = '';
  reportPage = 1;
  reportPageSize = 10;
  categorySearchTerm = '';
  categoryPage = 1;
  categoryPageSize = 10;
  showCategoryForm = false;
  categoryDraft: AdminCategory = this.emptyCategory();
  editingCategoryId: number | null = null;
  categoryError = '';
  readonly settingsTabs: SettingsTab[] = ['Général', 'Sécurité', 'Notifications'];
  settingsTab: SettingsTab = 'Général';
  settingsSaved = false;
  systemSettings = {
    applicationName: 'AGRO-BUSINESS',
    version: '1.0.0',
    contactEmail: 'contact@agro-business.com',
    timeZone: '(GMT) Afrique/Dakar',
    maintenance: false,
    registrations: true,
    emailNotifications: true,
    autoBackup: true,
    orderAlerts: true,
    reportAlerts: true,
  };
  adminProfile = {
    prenom: '',
    nom: '',
    telephone: '',
    adresse: '',
    role: 'Administrateur',
    createdAt: '',
  };
  profileDraft = { ...this.adminProfile };
  showProfileForm = false;
  profileMessage = '';
  profileError = '';

  constructor(
    private readonly router: Router,
    private readonly api: ApiService,
    private readonly auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.chargerProfil();
    this.chargerStatistiques();
    this.chargerRoles();
    this.chargerCategories();
    this.chargerUtilisateurs();
    this.chargerProduits();
    this.chargerCommandes();
    this.chargerSignalements();
    this.chargerNotifications();
  }

  // ---------- Chargements ----------

  private chargerProfil(): void {
    const user = this.auth.getUser();
    if (user) {
      this.appliquerProfil(user);
    }
  }

  private appliquerProfil(user: ApiUser): void {
    this.adminProfile = {
      prenom: user.prenom,
      nom: user.nom,
      telephone: user.telephone,
      adresse: user.adresse ?? '',
      role: user.role?.nom ? this.capitaliser(user.role.nom) : 'Administrateur',
      createdAt: user.created_at ? this.formaterDate(user.created_at) : '',
    };
  }

  private chargerStatistiques(): void {
    this.api.adminStatistiques().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.erreurApi = '';
      },
      error: () => {
        this.erreurApi = 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.';
      },
    });
  }

  private chargerRoles(): void {
    this.api.roles().subscribe({
      next: (roles) => {
        this.roles = roles.map((role) => ({
          id: role.id,
          nom: this.capitaliser(role.nom),
          description: role.description ?? '',
          userCount: role.users_count ?? 0,
          builtIn: ROLES_SYSTEME.includes(role.nom.toLocaleLowerCase()),
        }));
      },
      error: () => undefined,
    });
  }

  private chargerCategories(): void {
    this.api.categories().subscribe({
      next: (categories: ApiCategorie[]) => {
        this.categories = categories.map((categorie) => ({
          id: categorie.id,
          nom: categorie.nom,
          description: categorie.description ?? '',
          produits: categorie.produits_count ?? 0,
        }));
      },
      error: () => undefined,
    });
  }

  private chargerUtilisateurs(): void {
    this.api.adminUtilisateurs().subscribe({
      next: (page) => {
        this.users = page.data.map((user) => this.mapperUtilisateur(user));
      },
      error: () => undefined,
    });
  }

  private chargerProduits(): void {
    this.api.adminProduits().subscribe({
      next: (page) => {
        this.products = page.data.map((produit) => this.mapperProduit(produit));
      },
      error: () => undefined,
    });
  }

  private chargerCommandes(): void {
    this.api.adminCommandes().subscribe({
      next: (page) => {
        this.orders = page.data.map((commande) => this.mapperCommande(commande));
      },
      error: () => undefined,
    });
  }

  private chargerSignalements(): void {
    this.api.adminSignalements().subscribe({
      next: (page) => {
        this.reports = page.data.map((signalement) => this.mapperSignalement(signalement));
      },
      error: () => undefined,
    });
  }

  private chargerNotifications(): void {
    this.api.notifications().subscribe({
      next: (page) => {
        this.apiNotifications = page.data;
      },
      error: () => undefined,
    });
  }

  // ---------- Mappers (API → interface admin) ----------

  private mapperUtilisateur(user: ApiUser): AdminUser {
    const banni = !!user.banni_jusqu_au && new Date(user.banni_jusqu_au).getTime() > Date.now();
    return {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      telephone: user.telephone,
      adresse: user.adresse ?? '',
      roleId: user.role?.id ?? null,
      role: user.role?.nom ? this.capitaliser(user.role.nom) : '—',
      statut: banni ? 'Banni' : 'Actif',
      createdAt: user.created_at ? this.formaterDate(user.created_at) : '—',
    };
  }

  private mapperProduit(produit: ApiProduit): AdminProduct {
    return {
      id: produit.id,
      nom: produit.nom,
      categorieId: produit.categorie?.id ?? produit.categorie_id ?? null,
      categorie: produit.categorie?.nom ?? 'Sans catégorie',
      description: produit.description ?? '',
      prix: Number(produit.prix),
      quantite: produit.quantite,
      region: produit.region ?? '',
      imageUrl: produit.image ? `${API_BASE_URL}/storage/${produit.image}` : '',
    };
  }

  private mapperStatutCommande(statut: ApiCommandeStatut): AdminOrderStatut {
    switch (statut) {
      case 'acceptee':
        return 'Acceptée';
      case 'refusee':
        return 'Refusée';
      case 'livree':
        return 'Livrée';
      default:
        return 'En attente';
    }
  }

  private mapperCommande(commande: ApiCommande): AdminOrder {
    const lignes = (commande.produits ?? []).map((produit) => ({
      nom: produit.nom,
      quantite: produit.pivot?.quantite ?? 1,
      prixUnitaire: Number(produit.pivot?.prix_unitaire ?? produit.prix),
    }));
    const agriculteurs = [
      ...new Set((commande.produits ?? []).map((p) => p.agriculteur).filter(Boolean).map(
        (a) => `${a?.prenom ?? ''} ${a?.nom ?? ''}`.trim(),
      )),
    ];

    return {
      id: commande.id,
      client: commande.client ? `${commande.client.prenom} ${commande.client.nom}`.trim() : '—',
      agriculteur: agriculteurs.length > 0 ? agriculteurs.join(', ') : '—',
      produits: lignes.map((ligne) => `${ligne.nom} (×${ligne.quantite})`).join(', ') || '—',
      montant: Number(commande.total),
      statut: this.mapperStatutCommande(commande.statut),
      date: commande.created_at ? this.formaterDate(commande.created_at) : '—',
      heure: commande.created_at ? this.formaterHeure(commande.created_at) : '',
      lignes,
    };
  }

  private mapperSignalement(signalement: ApiSignalement): AdminReport {
    return {
      id: signalement.id,
      produit: signalement.produit?.nom ?? '—',
      signaleur: signalement.client ? `${signalement.client.prenom} ${signalement.client.nom}`.trim() : '—',
      signale: signalement.signale ? `${signalement.signale.prenom} ${signalement.signale.nom}`.trim() : '—',
      motif: signalement.motif,
      statut: signalement.statut === 'ouvert' ? 'En attente' : 'Traité',
      date: signalement.created_at ? this.formaterDate(signalement.created_at) : '—',
    };
  }

  // ---------- Notifications ----------

  get adminNotifications(): ApiNotification[] {
    return this.apiNotifications;
  }

  get unreadNotificationCount(): number {
    return this.apiNotifications.filter((notification) => !notification.lu).length;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showAccountMenu = false;
    if (this.showNotifications) {
      const nonLues = this.apiNotifications.filter((notification) => !notification.lu);
      nonLues.forEach((notification) =>
        this.api.marquerNotificationLue(notification.id).subscribe({
          next: () => {
            notification.lu = true;
          },
          error: () => undefined,
        }),
      );
    }
  }

  // ---------- Utilisateurs ----------

  get filteredUsers(): AdminUser[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    return this.users.filter((user) => {
      const matchesQuery =
        !query ||
        `${user.prenom} ${user.nom} ${user.telephone}`.toLocaleLowerCase().includes(query);
      return matchesQuery && (!this.roleFilter || user.role === this.roleFilter);
    });
  }

  get visibleUsers(): AdminUser[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredUsers.slice(start, start + this.pageSize);
  }

  get filteredRoles(): AdminRole[] {
    const query = this.roleSearchTerm.trim().toLocaleLowerCase();
    return this.roles.filter((role) =>
      `${role.nom} ${role.description}`.toLocaleLowerCase().includes(query),
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredUsers.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  resetPagination(): void {
    this.currentPage = 1;
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  openAddUser(): void {
    this.addUserError = '';
    this.showAddUser = true;
  }

  closeAddUser(): void {
    this.showAddUser = false;
    this.addUserError = '';
    this.newUser = this.emptyUser();
  }

  openAdminProfile(): void {
    this.showAccountMenu = false;
    this.selectSection('profile');
  }

  closeDemoSession(): void {
    this.showAccountMenu = false;
    void this.router.navigateByUrl('/');
  }

  selectSection(section: AdminSection): void {
    this.activeSection = section;
    this.selectedUser = null;
    this.selectedProduct = null;
    this.roleView = 'list';
    this.selectedOrder = null;
  }

  openUser(user: AdminUser): void {
    this.selectedUser = user;
    this.detailsTab = 'Informations';
  }

  removeUser(user: AdminUser, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Supprimer définitivement le compte de ${user.prenom} ${user.nom} ?`)) {
      return;
    }
    this.api.adminSupprimerUtilisateur(user.id).subscribe({
      next: () => {
        this.users = this.users.filter((item) => item.id !== user.id);
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.chargerStatistiques();
      },
      error: () => {
        this.addUserError = 'La suppression a échoué côté serveur.';
        setTimeout(() => (this.addUserError = ''), 4000);
      },
    });
  }

  addUser(event: Event): void {
    event.preventDefault();
    const prenom = this.newUser.prenom.trim();
    const nom = this.newUser.nom.trim();
    const telephone = this.newUser.telephone.trim();
    const password = String(this.newUser.password ?? '');
    const confirmation = String(this.newUser.passwordConfirmation ?? '');
    if (!prenom || !nom || !telephone || password.length < 6 || !this.newUser.roleId) {
      this.addUserError =
        'Le prénom, le nom, le téléphone, un rôle et un mot de passe de 6 caractères minimum sont obligatoires.';
      return;
    }
    if (password !== confirmation) {
      this.addUserError = 'La confirmation du mot de passe est différente.';
      return;
    }

    const doublon = this.users.some((user) => user.telephone === telephone);
    if (doublon) {
      this.addUserError = 'Un utilisateur avec ce numéro de téléphone existe déjà.';
      return;
    }

    this.api
      .adminCreerUtilisateur({
        prenom,
        nom,
        telephone,
        adresse: this.newUser.adresse.trim(),
        role_id: this.newUser.roleId,
        password,
      })
      .subscribe({
        next: (user) => {
          this.users = [this.mapperUtilisateur(user), ...this.users];
          this.currentPage = 1;
          this.closeAddUser();
          this.chargerStatistiques();
        },
        error: (error: unknown) => {
          this.addUserError = this.messageErreur(
            error,
            'La création du compte a échoué côté serveur.',
          );
        },
      });
  }

  // ---------- Rôles ----------

  startNewRole(): void {
    this.roleDraft = this.emptyRole();
    this.roleError = '';
    this.roleView = 'form';
  }

  editRole(role: AdminRole): void {
    this.roleDraft = { ...role };
    this.roleError = '';
    this.roleView = 'form';
  }

  cancelRoleEdit(): void {
    this.roleView = 'list';
    this.roleError = '';
  }

  saveRole(event: Event): void {
    event.preventDefault();
    const nom = this.roleDraft.nom.trim();
    const description = this.roleDraft.description.trim();
    if (!nom || !description) {
      this.roleError = 'Le nom et la description du rôle sont obligatoires.';
      return;
    }

    const doublon = this.roles.some(
      (role) =>
        role.id !== this.roleDraft.id &&
        role.nom.toLocaleLowerCase() === nom.toLocaleLowerCase(),
    );
    if (doublon) {
      this.roleError = 'Un rôle portant ce nom existe déjà.';
      return;
    }

    const payload = { nom, description };
    const demande = this.roleDraft.id
      ? this.api.adminModifierRole(this.roleDraft.id, payload)
      : this.api.adminCreerRole(payload);

    demande.subscribe({
      next: (role) => {
        const mappe: AdminRole = {
          id: role.id,
          nom: this.capitaliser(role.nom),
          description: role.description ?? '',
          userCount: role.users_count ?? this.roleDraft.userCount,
          builtIn: ROLES_SYSTEME.includes(role.nom.toLocaleLowerCase()),
        };
        if (this.roleDraft.id) {
          this.roles = this.roles.map((item) => (item.id === mappe.id ? mappe : item));
        } else {
          this.roles = [...this.roles, mappe];
        }
        this.cancelRoleEdit();
      },
      error: (error: unknown) => {
        this.roleError = this.messageErreur(error, "L'enregistrement du rôle a échoué côté serveur.");
      },
    });
  }

  removeRole(role: AdminRole, event: Event): void {
    event.stopPropagation();
    if (role.builtIn) {
      this.roleError = 'Les rôles système ne peuvent pas être supprimés.';
      return;
    }
    this.api.adminSupprimerRole(role.id).subscribe({
      next: () => {
        this.roles = this.roles.filter((item) => item.id !== role.id);
        this.roleError = '';
      },
      error: (error: unknown) => {
        this.roleError = this.messageErreur(error, 'La suppression du rôle a échoué côté serveur.');
      },
    });
  }

  // ---------- Produits ----------

  get filteredProducts(): AdminProduct[] {
    const query = this.productSearchTerm.trim().toLocaleLowerCase();
    return this.products.filter((product) => {
      const matchesQuery =
        !query || `${product.nom} ${product.categorie}`.toLocaleLowerCase().includes(query);
      const matchesStatus =
        !this.productStatusFilter ||
        (this.productStatusFilter === 'En stock' && product.quantite > 0) ||
        (this.productStatusFilter === 'Rupture' && product.quantite === 0);
      return (
        matchesQuery &&
        matchesStatus &&
        (!this.productCategoryFilter || product.categorie === this.productCategoryFilter)
      );
    });
  }

  get productCategories(): string[] {
    return [...new Set(this.products.map((product) => product.categorie))];
  }

  get visibleProducts(): AdminProduct[] {
    const start = (this.productPage - 1) * this.productPageSize;
    return this.filteredProducts.slice(start, start + this.productPageSize);
  }

  get productTotalPages(): number {
    return Math.max(1, Math.ceil(this.filteredProducts.length / this.productPageSize));
  }

  get productPages(): number[] {
    return Array.from({ length: this.productTotalPages }, (_, index) => index + 1);
  }

  openProduct(product: AdminProduct): void {
    this.selectedProduct = product;
  }

  setProductPage(page: number): void {
    if (page >= 1 && page <= this.productTotalPages) {
      this.productPage = page;
    }
  }

  resetProductPage(): void {
    this.productPage = 1;
  }

  openProductForm(product?: AdminProduct): void {
    this.productError = '';
    this.editingProductId = product?.id ?? null;
    this.productDraft = product ? { ...product } : this.emptyProduct();
    this.productImageFile = null;
    this.showProductForm = true;
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.productError = '';
    this.editingProductId = null;
    this.productDraft = this.emptyProduct();
    this.productImageFile = null;
  }

  onProductImageSelected(event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.files?.[0]) {
      this.productImageFile = input.files[0];
    }
  }

  saveProduct(event: Event): void {
    event.preventDefault();
    const nom = this.productDraft.nom.trim();
    if (!nom || !this.productDraft.categorieId || this.productDraft.prix <= 0) {
      this.productError = 'Saisissez un nom, une catégorie et un prix supérieur à zéro.';
      return;
    }

    const payload: ApiProduitPayload = {
      nom,
      categorie_id: this.productDraft.categorieId,
      description: this.productDraft.description,
      prix: this.productDraft.prix,
      quantite: Math.max(0, this.productDraft.quantite),
      region: this.productDraft.region,
      type_vente: 'les_deux',
      statut: 'mure',
      image: this.productImageFile,
    };

    const demande = this.editingProductId
      ? this.api.adminModifierProduit(this.editingProductId, payload)
      : this.api.adminCreerProduit(payload);

    demande.subscribe({
      next: (produit) => {
        const mappe = this.mapperProduit(produit);
        if (this.editingProductId) {
          this.products = this.products.map((item) => (item.id === mappe.id ? mappe : item));
          if (this.selectedProduct?.id === mappe.id) {
            this.selectedProduct = mappe;
          }
        } else {
          this.products = [mappe, ...this.products];
          this.productPage = 1;
        }
        this.closeProductForm();
        this.chargerStatistiques();
      },
      error: (error: unknown) => {
        this.productError = this.messageErreur(error, "L'enregistrement du produit a échoué côté serveur.");
      },
    });
  }

  removeProduct(product: AdminProduct, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Supprimer le produit « ${product.nom} » ?`)) {
      return;
    }
    this.api.adminSupprimerProduit(product.id).subscribe({
      next: () => {
        this.products = this.products.filter((item) => item.id !== product.id);
        if (this.selectedProduct?.id === product.id) {
          this.selectedProduct = null;
        }
        this.productPage = Math.min(this.productPage, this.productTotalPages);
        this.chargerStatistiques();
      },
      error: () => {
        this.productError = 'La suppression du produit a échoué côté serveur.';
        setTimeout(() => (this.productError = ''), 4000);
      },
    });
  }

  // ---------- Commandes ----------

  get filteredOrders(): AdminOrder[] {
    const query = this.orderSearchTerm.trim().toLocaleLowerCase();
    return this.orders.filter((order) => {
      const matchesQuery =
        !query ||
        `${order.id} ${order.client} ${order.agriculteur} ${order.produits}`
          .toLocaleLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (!this.orderViewFilter ||
          (this.orderViewFilter === 'Récentes' &&
            order.date ===
              this.orders.reduce((recente, item) => (item.date > recente ? item.date : recente), ''))) &&
        (!this.orderStatusFilter || order.statut === this.orderStatusFilter) &&
        (!this.orderDateFilter || order.date === this.formaterDate(this.orderDateFilter))
      );
    });
  }

  get visibleOrders(): AdminOrder[] {
    const start = (this.orderPage - 1) * this.orderPageSize;
    return this.filteredOrders.slice(start, start + this.orderPageSize);
  }

  get orderTotalPages(): number {
    return Math.max(1, Math.ceil(this.filteredOrders.length / this.orderPageSize));
  }

  get orderPages(): number[] {
    return Array.from({ length: this.orderTotalPages }, (_, index) => index + 1);
  }

  openOrder(order: AdminOrder): void {
    this.selectedOrder = order;
  }

  setOrderPage(page: number): void {
    if (page >= 1 && page <= this.orderTotalPages) {
      this.orderPage = page;
    }
  }

  orderProductImage(productName: string): string | null {
    const premierMot = productName.trim().split(/\s+/)[0]?.toLocaleLowerCase();
    return (
      this.products.find(
        (product) => product.nom.split(/\s+/)[0]?.toLocaleLowerCase() === premierMot,
      )?.imageUrl ?? null
    );
  }

  exportOrders(): void {
    this.downloadCsv(
      'commandes.csv',
      ['Référence', 'Client', 'Agriculteur', 'Produits', 'Montant CFA', 'Statut', 'Date'],
      this.filteredOrders.map((order) => [
        `#${order.id}`,
        order.client,
        order.agriculteur,
        order.produits,
        order.montant,
        order.statut,
        order.date,
      ]),
    );
  }

  // ---------- Signalements ----------

  get filteredReports(): AdminReport[] {
    const query = this.reportSearchTerm.trim().toLocaleLowerCase();
    return this.reports.filter((report) => {
      const matchesQuery =
        !query ||
        `${report.id} ${report.produit} ${report.signaleur} ${report.motif}`
          .toLocaleLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (!this.reportStatusFilter || report.statut === this.reportStatusFilter)
      );
    });
  }

  get visibleReports(): AdminReport[] {
    const start = (this.reportPage - 1) * this.reportPageSize;
    return this.filteredReports.slice(start, start + this.reportPageSize);
  }

  get reportTotalPages(): number {
    return Math.max(1, Math.ceil(this.filteredReports.length / this.reportPageSize));
  }

  get reportPages(): number[] {
    return Array.from({ length: this.reportTotalPages }, (_, index) => index + 1);
  }

  markReportHandled(report: AdminReport): void {
    if (report.statut === 'Traité') {
      return;
    }
    this.api.adminTraiterSignalement(report.id, 'traite').subscribe({
      next: () => {
        this.reports = this.reports.map((item) =>
          item.id === report.id ? { ...item, statut: 'Traité' } : item,
        );
        this.chargerStatistiques();
      },
      error: () => undefined,
    });
  }

  removeReport(report: AdminReport, event: Event): void {
    event.stopPropagation();
    this.api.adminSupprimerSignalement(report.id).subscribe({
      next: () => {
        this.reports = this.reports.filter((item) => item.id !== report.id);
        this.reportPage = Math.min(this.reportPage, this.reportTotalPages);
        this.chargerStatistiques();
      },
      error: () => undefined,
    });
  }

  setReportPage(page: number): void {
    if (page >= 1 && page <= this.reportTotalPages) {
      this.reportPage = page;
    }
  }

  // ---------- Catégories ----------

  get filteredCategories(): AdminCategory[] {
    const query = this.categorySearchTerm.trim().toLocaleLowerCase();
    return this.categories.filter((category) =>
      `${category.nom} ${category.description}`.toLocaleLowerCase().includes(query),
    );
  }

  get visibleCategories(): AdminCategory[] {
    const start = (this.categoryPage - 1) * this.categoryPageSize;
    return this.filteredCategories.slice(start, start + this.categoryPageSize);
  }

  get categoryTotalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCategories.length / this.categoryPageSize));
  }

  get categoryPages(): number[] {
    return Array.from({ length: this.categoryTotalPages }, (_, index) => index + 1);
  }

  openCategoryForm(category?: AdminCategory): void {
    this.categoryError = '';
    this.editingCategoryId = category?.id ?? null;
    this.categoryDraft = category ? { ...category } : this.emptyCategory();
    this.showCategoryForm = true;
  }

  closeCategoryForm(): void {
    this.showCategoryForm = false;
    this.categoryError = '';
    this.categoryDraft = this.emptyCategory();
    this.editingCategoryId = null;
  }

  saveCategory(event: Event): void {
    event.preventDefault();
    const nom = this.categoryDraft.nom.trim();
    if (!nom || !this.categoryDraft.description.trim()) {
      this.categoryError = 'Le nom et la description sont obligatoires.';
      return;
    }

    if (this.categories.some((item) =>
      item.id !== this.editingCategoryId && item.nom.toLocaleLowerCase() === nom.toLocaleLowerCase(),
    )) {
      this.categoryError = 'Cette catégorie existe déjà.';
      return;
    }

    const payload = { nom, description: this.categoryDraft.description.trim() };
    const demande = this.editingCategoryId
      ? this.api.adminModifierCategorie(this.editingCategoryId, payload)
      : this.api.adminCreerCategorie(payload);

    demande.subscribe({
      next: (categorie) => {
        const mappe: AdminCategory = {
          id: categorie.id,
          nom: categorie.nom,
          description: categorie.description ?? '',
          produits: categorie.produits_count ?? this.categoryDraft.produits,
        };
        if (this.editingCategoryId) {
          this.categories = this.categories.map((item) =>
            item.id === mappe.id ? mappe : item,
          );
        } else {
          this.categories = [...this.categories, mappe];
        }
        this.closeCategoryForm();
        this.chargerProduits();
      },
      error: (error: unknown) => {
        this.categoryError = this.messageErreur(error, "L'enregistrement de la catégorie a échoué côté serveur.");
      },
    });
  }

  removeCategory(category: AdminCategory, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Supprimer la catégorie « ${category.nom} » ?`)) {
      return;
    }
    this.api.adminSupprimerCategorie(category.id).subscribe({
      next: () => {
        this.categories = this.categories.filter((item) => item.id !== category.id);
        this.categoryPage = Math.min(this.categoryPage, this.categoryTotalPages);
      },
      error: (error: unknown) => {
        this.categoryError = this.messageErreur(error, 'La suppression de la catégorie a échoué côté serveur.');
        setTimeout(() => (this.categoryError = ''), 4000);
      },
    });
  }

  setCategoryPage(page: number): void {
    if (page >= 1 && page <= this.categoryTotalPages) {
      this.categoryPage = page;
    }
  }

  // ---------- Statistiques ----------

  /** Répartition des utilisateurs (pourcentages du donut du tableau de bord). */
  get repartitionUtilisateurs(): { agriculteurs: number; clients: number; autres: number } {
    if (!this.stats || this.stats.total_utilisateurs === 0) {
      return { agriculteurs: 0, clients: 0, autres: 0 };
    }
    const total = this.stats.total_utilisateurs;
    const agriculteurs = Math.round((this.stats.total_agriculteurs / total) * 100);
    const clients = Math.round((this.stats.total_clients / total) * 100);
    return { agriculteurs, clients, autres: Math.max(0, 100 - agriculteurs - clients) };
  }

  exportStatistics(): void {
    const stats = this.stats;
    this.downloadCsv(
      'statistiques-agro-business.csv',
      ['Indicateur', 'Valeur'],
      stats
        ? [
            ['Utilisateurs', stats.total_utilisateurs],
            ['Agriculteurs', stats.total_agriculteurs],
            ['Clients', stats.total_clients],
            ['Produits', stats.total_produits],
            ['Commandes', stats.total_commandes],
            ['Revenu total CFA', stats.revenu_total],
            ['Panier moyen CFA', this.panierMoyen],
            ['Signalements en attente', stats.signalements_en_attente],
          ]
        : [['Indisponible', '']],
    );
  }

  /** Panier moyen : revenu total divisé par le nombre de commandes. */
  get panierMoyen(): number {
    if (!this.stats || this.stats.total_commandes === 0) {
      return 0;
    }
    return Math.round(this.stats.revenu_total / this.stats.total_commandes);
  }

  // ---------- Paramètres (locaux : aucune table settings côté backend) ----------

  saveSettings(): void {
    this.settingsSaved = true;
  }

  // ---------- Profil ----------

  openProfileForm(): void {
    this.profileDraft = { ...this.adminProfile };
    this.profileMessage = '';
    this.profileError = '';
    this.showProfileForm = true;
  }

  saveProfile(event: Event): void {
    event.preventDefault();
    const prenom = this.profileDraft.prenom.trim();
    const nom = this.profileDraft.nom.trim();
    if (!prenom || !nom) {
      this.profileMessage = 'Le prénom et le nom sont obligatoires.';
      return;
    }

    this.api.updateMe({ nom, prenom, adresse: this.profileDraft.adresse.trim() }).subscribe({
      next: (user) => {
        this.auth.setSession(user, this.auth.getToken());
        this.appliquerProfil(user);
        this.showProfileForm = false;
        this.profileMessage = 'Votre profil a été mis à jour.';
      },
      error: (error: unknown) => {
        this.profileError = this.messageErreur(error, 'La mise à jour du profil a échoué côté serveur.');
      },
    });
  }

  /** Déconnexion : révoque le token Sanctum, vide la session, retour à l'accueil. */
  seDeconnecter(): void {
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }

  // ---------- Outils privés ----------

  private emptyRole(): AdminRole {
    return { id: 0, nom: '', description: '', userCount: 0, builtIn: false };
  }

  private emptyProduct(): AdminProduct {
    return {
      id: 0,
      nom: '',
      categorieId: this.categories[0]?.id ?? null,
      categorie: this.categories[0]?.nom ?? '',
      description: '',
      prix: 0,
      quantite: 0,
      region: '',
      imageUrl: '',
    };
  }

  private emptyCategory(): AdminCategory {
    return { id: 0, nom: '', description: '', produits: 0 };
  }

  private emptyUser(): AdminUser & { password?: string; passwordConfirmation?: string } {
    return {
      id: 0,
      nom: '',
      prenom: '',
      telephone: '',
      adresse: '',
      roleId: null,
      role: 'Client',
      statut: 'Actif',
      createdAt: '',
      password: '',
      passwordConfirmation: '',
    };
  }

  /** Extrait un message d'erreur lisible d'une réponse Laravel (validation 422, 403…). */
  private messageErreur(error: unknown, defaut: string): string {
    if (typeof error === 'object' && error !== null) {
      const erreurHttp = error as {
        status?: number;
        error?: { message?: string; errors?: Record<string, string[]> };
      };
      if (erreurHttp.error) {
        if (erreurHttp.error.errors) {
          const premierChamp = Object.values(erreurHttp.error.errors)[0];
          if (premierChamp?.[0]) {
            return premierChamp[0];
          }
        }
        if (erreurHttp.error.message) {
          return erreurHttp.error.message;
        }
      }
      if (erreurHttp.status === 403) {
        return 'Action refusée par le serveur.';
      }
    }
    return defaut;
  }

  private capitaliser(texte: string): string {
    return texte ? texte.charAt(0).toLocaleUpperCase() + texte.slice(1) : '';
  }

  private formaterDate(date: string | Date): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(date));
  }

  private formaterHeure(date: string | Date): string {
    return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(
      new Date(date),
    );
  }

  private downloadCsv(filename: string, headers: (string | number)[], rows: (string | number)[][]): void {
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}
