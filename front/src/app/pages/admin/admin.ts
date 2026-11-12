import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';
import { DemoMarketplaceService, DemoNotification } from '../../services/demo-marketplace.service';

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

interface AdminUser {
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'Actif' | 'En attente';
  address: string;
  joinedAt: string;
}

interface AdminRole {
  id: number;
  name: string;
  description: string;
  userCount: number;
  permissions: string[];
  builtIn?: boolean;
}

interface AdminProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  imageUrl?: string;
}

interface AdminOrder {
  id: string;
  client: string;
  farmer: string;
  products: string;
  amount: number;
  status: 'Acceptée' | 'En attente' | 'Refusée' | 'Livrée';
  date: string;
  time: string;
  productName: string;
  quantity: string;
  unitPrice: number;
}

interface AdminReport {
  id: number;
  type: 'Produit' | 'Utilisateur' | 'Commande';
  item: string;
  reason: string;
  status: 'En attente' | 'Traité';
  date: string;
}

interface AdminCategory {
  id: number;
  name: string;
  description: string;
  products: number;
  imageUrl: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class AdminComponent {
  readonly availablePermissions = [
    'Voir les utilisateurs',
    'Voir les produits',
    'Voir les commandes',
    'Gérer les signalements',
    'Gérer les rôles',
  ];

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

  users: AdminUser[] = [
    {
      name: 'Mamadou Diop',
      email: 'mamadou@gmail.com',
      phone: '77 123 45 67',
      role: 'Agriculteur',
      status: 'Actif',
      address: 'Saint-Louis, Sénégal',
      joinedAt: '12 mars 2024',
    },
    {
      name: 'Fatou Ndiaye',
      email: 'fatou@gmail.com',
      phone: '76 987 65 43',
      role: 'Client',
      status: 'Actif',
      address: 'Dakar, Sénégal',
      joinedAt: '18 mars 2024',
    },
    {
      name: 'Oumar Sarr',
      email: 'oumar@gmail.com',
      phone: '77 654 32 10',
      role: 'Commerçant',
      status: 'Actif',
      address: 'Thiès, Sénégal',
      joinedAt: '25 mars 2024',
    },
    {
      name: 'Aïssatou Fall',
      email: 'aissatou@gmail.com',
      phone: '78 123 45 78',
      role: 'Client',
      status: 'Actif',
      address: 'Dakar, Sénégal',
      joinedAt: '2 avril 2024',
    },
    {
      name: 'Alpha Diop',
      email: 'alpha@gmail.com',
      phone: '77 321 09 87',
      role: 'Agriculteur',
      status: 'Actif',
      address: 'Kaolack, Sénégal',
      joinedAt: '10 avril 2024',
    },
    {
      name: 'Mariama Ba',
      email: 'mariama@gmail.com',
      phone: '78 456 78 90',
      role: 'Client',
      status: 'Actif',
      address: 'Saint-Louis, Sénégal',
      joinedAt: '14 avril 2024',
    },
    {
      name: 'Cheikh Faye',
      email: 'cheikh@gmail.com',
      phone: '76 543 21 09',
      role: 'Commerçant',
      status: 'Actif',
      address: 'Mbour, Sénégal',
      joinedAt: '20 avril 2024',
    },
    {
      name: 'Aminata Kane',
      email: 'aminata@gmail.com',
      phone: '77 112 34 56',
      role: 'Agriculteur',
      status: 'Actif',
      address: 'Louga, Sénégal',
      joinedAt: '26 avril 2024',
    },
  ];

  roles: AdminRole[] = [
    { id: 1, name: 'Client', description: 'Accès aux achats et commandes', userCount: 842, permissions: ['Voir les produits'], builtIn: true },
    { id: 2, name: 'Agriculteur', description: 'Vente de produits agricoles', userCount: 386, permissions: ['Voir les produits', 'Voir les commandes'], builtIn: true },
    { id: 3, name: 'Commerçant', description: 'Achat en gros et revente', userCount: 95, permissions: ['Voir les produits', 'Voir les commandes'], builtIn: true },
    { id: 4, name: 'Administrateur', description: 'Gestion complète du système', userCount: 2, permissions: [...this.availablePermissions], builtIn: true },
  ];

  products: AdminProduct[] = [
    { id: 1, name: 'Mangue Kent', category: 'Fruits', price: 1000, stock: 50, image: '🥭', imageUrl: '/assets/mangue.png' },
    { id: 2, name: 'Tomate fraîche', category: 'Légumes', price: 750, stock: 80, image: '🍅', imageUrl: '/assets/tomate fraiche.png' },
    { id: 3, name: 'Oignon local', category: 'Légumes', price: 600, stock: 120, image: '🧅', imageUrl: '/assets/ogon local.png' },
    { id: 4, name: 'Carotte', category: 'Légumes', price: 800, stock: 40, image: '🥕' },
    { id: 5, name: 'Manioc racine', category: 'Féculents', price: 1500, stock: 60, image: '🥔', imageUrl: '/assets/manioc local.png' },
    { id: 6, name: 'Riz local', category: 'Céréales', price: 1200, stock: 150, image: '🌾', imageUrl: '/assets/riz local.png' },
  ];

  orders: AdminOrder[] = [
    { id: '#CMD-2025-001', client: 'Awa Diop', farmer: 'Mamadou Diop', products: 'Mangue (5kg)', amount: 5000, status: 'Livrée', date: '16/05/2025', time: '14:32', productName: 'Mangue Kent', quantity: '5 kg', unitPrice: 1000 },
    { id: '#CMD-2025-002', client: 'El Hadji Sow', farmer: 'Khadija Sène', products: 'Tomate (10kg)', amount: 7500, status: 'En attente', date: '15/05/2025', time: '11:20', productName: 'Tomate fraîche', quantity: '10 kg', unitPrice: 750 },
    { id: '#CMD-2025-003', client: 'Mariama Sarr', farmer: 'Oumar Seck', products: 'Oignon (2kg)', amount: 12000, status: 'En attente', date: '14/05/2025', time: '09:15', productName: 'Oignon local', quantity: '2 kg', unitPrice: 6000 },
    { id: '#CMD-2025-004', client: 'Ahmed Fall', farmer: 'Alassane Fall', products: 'Arachide (5kg)', amount: 8000, status: 'Acceptée', date: '13/05/2025', time: '16:05', productName: 'Arachide', quantity: '5 kg', unitPrice: 1600 },
    { id: '#CMD-2025-005', client: 'Fatou B.', farmer: 'Cheikh Léye', products: 'Riz local (15kg)', amount: 18000, status: 'Refusée', date: '12/05/2025', time: '10:40', productName: 'Riz local', quantity: '15 kg', unitPrice: 1200 },
  ];

  reports: AdminReport[] = [
    { id: 1, type: 'Produit', item: 'Mangue Kent', reason: 'Description incorrecte', status: 'En attente', date: '16/05/2025' },
    { id: 2, type: 'Utilisateur', item: 'Mamadou Diop', reason: 'Faux profil', status: 'Traité', date: '15/05/2025' },
    { id: 3, type: 'Commande', item: '#CMD-2025-002', reason: 'Commande non reçue', status: 'En attente', date: '15/05/2025' },
    { id: 4, type: 'Produit', item: 'Tomate fraîche', reason: 'Produit non conforme', status: 'En attente', date: '14/05/2025' },
    { id: 5, type: 'Utilisateur', item: 'Oumar Sarr', reason: 'Comportement inapproprié', status: 'Traité', date: '13/05/2025' },
  ];

  categories: AdminCategory[] = [
    { id: 1, imageUrl: '/assets/maquette/f_tomate.jpg', name: 'Légumes', description: 'Légumes frais et de saison', products: 245 },
    { id: 2, imageUrl: '/assets/maquette/f_mangue.jpg', name: 'Fruits', description: 'Fruits locaux et exotiques', products: 189 },
    { id: 3, imageUrl: '/assets/maquette/f_riz.jpg', name: 'Céréales', description: 'Céréales et dérivés', products: 120 },
    { id: 4, imageUrl: '/assets/manioc local.png', name: 'Tubercules', description: 'Patates, manioc, ignames', products: 96 },
    { id: 5, imageUrl: '/assets/maquette/f_piment.jpg', name: 'Épices', description: 'Épices et aromates', products: 85 },
    { id: 6, imageUrl: '/assets/maquette/chou.jpg', name: 'Autres', description: 'Autres produits agricoles', products: 40 },
  ];

  readonly categoryImageOptions = [
    { label: 'Tomate', imageUrl: '/assets/maquette/f_tomate.jpg' },
    { label: 'Mangue', imageUrl: '/assets/maquette/f_mangue.jpg' },
    { label: 'Riz', imageUrl: '/assets/maquette/f_riz.jpg' },
    { label: 'Manioc', imageUrl: '/assets/manioc local.png' },
    { label: 'Piment', imageUrl: '/assets/maquette/f_piment.jpg' },
    { label: 'Chou', imageUrl: '/assets/maquette/chou.jpg' },
  ];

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
  newUser: AdminUser = this.emptyUser();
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
  productDraft: AdminProduct = this.emptyProduct();
  editingProductId: number | null = null;
  orderSearchTerm = '';
  orderViewFilter = '';
  orderStatusFilter = '';
  orderDateFilter = '';
  orderPeriodFilter = '';
  orderPage = 1;
  orderPageSize = 10;
  selectedOrder: AdminOrder | null = null;
  reportSearchTerm = '';
  reportStatusFilter = '';
  reportTypeFilter = '';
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
    twoFactor: false,
    loginAlerts: true,
    orderAlerts: true,
    reportAlerts: true,
  };
  adminProfile = {
    fullName: 'Abdoulaye Ndiaye',
    email: 'admin@agro-business.com',
    phone: '+221 77 123 45 67',
    address: 'Saint-Louis, Sénégal',
    role: 'Administrateur',
    createdAt: '01 mars 2024',
  };
  profileDraft = { ...this.adminProfile };
  showProfileForm = false;
  profileMessage = '';
  showPasswordForm = false;
  passwordDraft = { current: '', next: '', confirm: '' };
  passwordMessage = '';

  constructor(
    private readonly router: Router,
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly auth: AuthService,
  ) {
    this.reports.push(...marketplace.productReports.map((report) => ({
      id: report.id,
      type: 'Produit' as const,
      item: report.productName,
      reason: report.reason,
      status: report.status,
      date: report.createdAt.toLocaleDateString('fr-FR'),
    })));
  }

  get adminNotifications(): DemoNotification[] {
    return this.marketplace.notificationsFor('admin');
  }

  get unreadNotificationCount(): number {
    return this.adminNotifications.filter((notification) => !notification.read).length;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showAccountMenu = false;
    if (this.showNotifications) {
      this.marketplace.markNotificationsRead('admin');
    }
  }

  get filteredUsers(): AdminUser[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    return this.users.filter((user) => {
      const matchesQuery =
        !query ||
        `${user.name} ${user.email} ${user.phone}`.toLocaleLowerCase().includes(query);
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
      `${role.name} ${role.description}`.toLocaleLowerCase().includes(query),
    );
  }

  get filteredOrders(): AdminOrder[] {
    const query = this.orderSearchTerm.trim().toLocaleLowerCase();
    const latestOrderDate = this.orders.reduce((latest, order) => {
      const currentDate = order.date.split('/').reverse().join('-');
      const latestDate = latest.split('/').reverse().join('-');
      return currentDate > latestDate ? order.date : latest;
    }, '');
    return this.orders.filter((order) => {
      const matchesQuery =
        !query ||
        `${order.id} ${order.client} ${order.farmer} ${order.products}`
          .toLocaleLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (!this.orderViewFilter ||
          (this.orderViewFilter === 'Récentes' && order.date === latestOrderDate)) &&
        (!this.orderStatusFilter || order.status === this.orderStatusFilter) &&
        (!this.orderDateFilter ||
          order.date.split('/').reverse().join('-') === this.orderDateFilter) &&
        (!this.orderPeriodFilter ||
          order.date.endsWith(this.orderPeriodFilter))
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

  get filteredReports(): AdminReport[] {
    const query = this.reportSearchTerm.trim().toLocaleLowerCase();
    return this.reports.filter((report) => {
      const matchesQuery =
        !query ||
        `${report.id} ${report.type} ${report.item} ${report.reason}`
          .toLocaleLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (!this.reportStatusFilter || report.status === this.reportStatusFilter) &&
        (!this.reportTypeFilter || report.type === this.reportTypeFilter)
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

  get filteredCategories(): AdminCategory[] {
    const query = this.categorySearchTerm.trim().toLocaleLowerCase();
    return this.categories.filter((category) =>
      `${category.name} ${category.description}`.toLocaleLowerCase().includes(query),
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

  get filteredProducts(): AdminProduct[] {
    const query = this.productSearchTerm.trim().toLocaleLowerCase();
    return this.products.filter((product) => {
      const matchesQuery =
        !query ||
        `${product.name} ${product.category}`.toLocaleLowerCase().includes(query);
      const matchesStatus =
        !this.productStatusFilter ||
        (this.productStatusFilter === 'En stock' && product.stock > 0) ||
        (this.productStatusFilter === 'Rupture' && product.stock === 0);
      return (
        matchesQuery &&
        matchesStatus &&
        (!this.productCategoryFilter || product.category === this.productCategoryFilter)
      );
    });
  }

  get productCategories(): string[] {
    return [...new Set(this.products.map((product) => product.category))];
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
    this.users = this.users.filter((item) => item !== user);
    this.currentPage = Math.min(this.currentPage, this.totalPages);
  }

  addUser(event: Event): void {
    event.preventDefault();
    if (!this.newUser.name.trim() || !this.newUser.email.trim()) {
      this.addUserError = 'Le nom et une adresse email valide sont obligatoires.';
      return;
    }

    const duplicateEmail = this.users.some(
      (user) => user.email.toLocaleLowerCase() === this.newUser.email.trim().toLocaleLowerCase(),
    );
    if (duplicateEmail) {
      this.addUserError = 'Un utilisateur avec cette adresse email existe déjà.';
      return;
    }

    this.users = [{ ...this.newUser, status: 'Actif' }, ...this.users];
    this.currentPage = 1;
    this.closeAddUser();
  }

  startNewRole(): void {
    this.roleDraft = this.emptyRole();
    this.roleError = '';
    this.roleView = 'form';
  }

  editRole(role: AdminRole): void {
    this.roleDraft = { ...role, permissions: [...role.permissions] };
    this.roleError = '';
    this.roleView = 'form';
  }

  cancelRoleEdit(): void {
    this.roleView = 'list';
    this.roleError = '';
  }

  togglePermission(permission: string, event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const permissions = new Set(this.roleDraft.permissions);
    if (input.checked) {
      permissions.add(permission);
    } else {
      permissions.delete(permission);
    }
    this.roleDraft.permissions = [...permissions];
  }

  saveRole(event: Event): void {
    event.preventDefault();
    const name = this.roleDraft.name.trim();
    const description = this.roleDraft.description.trim();
    if (!name || !description) {
      this.roleError = 'Le nom et la description du rôle sont obligatoires.';
      return;
    }

    const duplicate = this.roles.some(
      (role) =>
        role.id !== this.roleDraft.id &&
        role.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    );
    if (duplicate) {
      this.roleError = 'Un rôle portant ce nom existe déjà.';
      return;
    }

    if (this.roleDraft.id) {
      this.roles = this.roles.map((role) =>
        role.id === this.roleDraft.id
          ? { ...this.roleDraft, name, description }
          : role,
      );
    } else {
      this.roles = [
        ...this.roles,
        { ...this.roleDraft, id: Math.max(0, ...this.roles.map((role) => role.id)) + 1, name, description },
      ];
    }
    this.cancelRoleEdit();
  }

  removeRole(role: AdminRole, event: Event): void {
    event.stopPropagation();
    if (role.builtIn) {
      this.roleError = 'Les rôles par défaut ne peuvent pas être supprimés.';
      return;
    }
    this.roles = this.roles.filter((item) => item.id !== role.id);
    this.roleError = '';
  }

  openProduct(product: AdminProduct): void {
    this.selectedProduct = product;
  }

  openOrder(order: AdminOrder): void {
    this.selectedOrder = order;
  }

  orderProductImage(productName: string): string | null {
    const firstWord = productName.trim().split(/\s+/)[0]?.toLocaleLowerCase();
    return this.products.find(
      (product) => product.name.split(/\s+/)[0]?.toLocaleLowerCase() === firstWord,
    )?.imageUrl ?? null;
  }

  setOrderPage(page: number): void {
    if (page >= 1 && page <= this.orderTotalPages) {
      this.orderPage = page;
    }
  }

  exportOrders(): void {
    this.downloadCsv(
      'commandes.csv',
      ['Référence', 'Client', 'Agriculteur', 'Produits', 'Montant CFA', 'Statut', 'Date'],
      this.filteredOrders.map((order) => [
        order.id,
        order.client,
        order.farmer,
        order.products,
        order.amount,
        order.status,
        order.date,
      ]),
    );
  }

  exportStatistics(): void {
    this.downloadCsv(
      'statistiques-agro-business.csv',
      ['Indicateur', 'Valeur'],
      [
        ['Ventes totales CFA', 5320000],
        ['Commandes', this.orders.length],
        ['Utilisateurs actifs', this.users.length],
        ['Panier moyen CFA', 6245],
        ['Produits', this.products.length],
      ],
    );
  }

  markReportHandled(report: AdminReport): void {
    this.marketplace.updateProductReportStatus(report.id, 'Traité');
    this.reports = this.reports.map((item) =>
      item.id === report.id ? { ...item, status: 'Traité' } : item,
    );
    this.reportPage = Math.min(this.reportPage, this.reportTotalPages);
  }

  removeReport(report: AdminReport, event: Event): void {
    event.stopPropagation();
    this.marketplace.removeProductReport(report.id);
    this.reports = this.reports.filter((item) => item.id !== report.id);
    this.reportPage = Math.min(this.reportPage, this.reportTotalPages);
  }

  setReportPage(page: number): void {
    if (page >= 1 && page <= this.reportTotalPages) {
      this.reportPage = page;
    }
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
    const name = this.categoryDraft.name.trim();
    if (!name || !this.categoryDraft.description.trim()) {
      this.categoryError = 'Le nom et la description sont obligatoires.';
      return;
    }

    if (this.categories.some((item) =>
      item.id !== this.editingCategoryId && item.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    )) {
      this.categoryError = 'Cette catégorie existe déjà.';
      return;
    }

    if (this.editingCategoryId !== null) {
      this.categories = this.categories.map((item) =>
        item.id === this.editingCategoryId ? { ...this.categoryDraft, name } : item,
      );
    } else {
      this.categories = [
        ...this.categories,
        { ...this.categoryDraft, id: Math.max(0, ...this.categories.map((item) => item.id)) + 1, name },
      ];
    }
    this.closeCategoryForm();
  }

  removeCategory(category: AdminCategory, event: Event): void {
    event.stopPropagation();
    this.categories = this.categories.filter((item) => item.id !== category.id);
    this.categoryPage = Math.min(this.categoryPage, this.categoryTotalPages);
  }

  setCategoryPage(page: number): void {
    if (page >= 1 && page <= this.categoryTotalPages) {
      this.categoryPage = page;
    }
  }

  saveSettings(): void {
    this.settingsSaved = true;
  }

  openProfileForm(): void {
    this.profileDraft = { ...this.adminProfile };
    this.profileMessage = '';
    this.showProfileForm = true;
  }

  /** Déconnexion : révoque le token Sanctum, vide la session, retour à l'accueil. */
  seDeconnecter(): void {
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }

  saveProfile(event: Event): void {
    event.preventDefault();
    if (!this.profileDraft.fullName.trim() || !this.profileDraft.email.trim()) {
      this.profileMessage = 'Le nom et l’email sont obligatoires.';
      return;
    }
    this.adminProfile = { ...this.profileDraft, fullName: this.profileDraft.fullName.trim() };
    this.showProfileForm = false;
    this.profileMessage = 'Votre profil a été mis à jour.';
  }

  savePassword(event: Event): void {
    event.preventDefault();
    if (!this.passwordDraft.current || this.passwordDraft.next.length < 8) {
      this.passwordMessage = 'Saisissez le mot de passe actuel et un nouveau mot de passe de 8 caractères minimum.';
      return;
    }
    if (this.passwordDraft.next !== this.passwordDraft.confirm) {
      this.passwordMessage = 'La confirmation du nouveau mot de passe est différente.';
      return;
    }
    this.passwordMessage = 'Mot de passe modifié pour cette démonstration.';
    this.passwordDraft = { current: '', next: '', confirm: '' };
    this.showPasswordForm = false;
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
    this.showProductForm = true;
  }

  closeProductForm(): void {
    this.showProductForm = false;
    this.productError = '';
    this.editingProductId = null;
    this.productDraft = this.emptyProduct();
  }

  saveProduct(event: Event): void {
    event.preventDefault();
    const name = this.productDraft.name.trim();
    if (!name || !this.productDraft.category || this.productDraft.price <= 0) {
      this.productError = 'Saisissez un nom, une catégorie et un prix supérieur à zéro.';
      return;
    }

    if (this.editingProductId !== null) {
      this.products = this.products.map((product) =>
        product.id === this.editingProductId
          ? { ...this.productDraft, name, stock: Math.max(0, this.productDraft.stock) }
          : product,
      );
      if (this.selectedProduct?.id === this.editingProductId) {
        this.selectedProduct = this.products.find(
          (product) => product.id === this.editingProductId,
        ) ?? null;
      }
    } else {
      this.products = [
        { ...this.productDraft, id: Math.max(0, ...this.products.map((product) => product.id)) + 1, name },
        ...this.products,
      ];
      this.productPage = 1;
    }
    this.closeProductForm();
  }

  removeProduct(product: AdminProduct, event: Event): void {
    event.stopPropagation();
    this.products = this.products.filter((item) => item.id !== product.id);
    if (this.selectedProduct?.id === product.id) {
      this.selectedProduct = null;
    }
    this.productPage = Math.min(this.productPage, this.productTotalPages);
  }

  private emptyRole(): AdminRole {
    return {
      id: 0,
      name: '',
      description: '',
      userCount: 0,
      permissions: [...this.availablePermissions],
    };
  }

  private emptyProduct(): AdminProduct {
    return {
      id: 0,
      name: '',
      category: 'Fruits',
      price: 0,
      stock: 0,
      image: '🌱',
    };
  }

  private emptyCategory(): AdminCategory {
    return { id: 0, imageUrl: this.categoryImageOptions[0].imageUrl, name: '', description: '', products: 0 };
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

  private emptyUser(): AdminUser {
    return {
      name: '',
      email: '',
      phone: '',
      role: 'Client',
      status: 'Actif',
      address: '',
      joinedAt: new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    };
  }
}
