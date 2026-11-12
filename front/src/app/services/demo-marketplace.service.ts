import { Injectable } from '@angular/core';

export type StockProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  wholesalePrice: number;
  total: number;
  sold: number;
  remaining: number;
  unit: string;
  location: string;
  photoName: string;
  state: 'En ligne' | 'Stock faible' | 'Indisponible' | 'Brouillon';
  tone: 'green' | 'orange' | 'gray';
};

export type CartItem = {
  /** Identifiant du produit dans la base (nécessaire pour l'API du panier). */
  produitId?: number;
  /** Identifiant du producteur, pour calculer les frais par commande. */
  producteurId?: number;
  name: string;
  unitPrice: number;
  unitLabel: string;
  quantity: number;
  image: string;
};

export type MarketplaceProduct = {
  /** Identifiant du produit dans la base (utilisé pour /api/produits/{id}). */
  id?: number;
  name: string;
  category: string;
  price: number;
  promotionPrice?: number;
  unit: string;
  image: string;
  producer: string;
};

export type MarketplaceProducer = {
  name: string;
  location: string;
  description: string;
  productCount: number;
  image: string;
};

export type ClientOrder = {
  reference: string;
  date: string;
  status: 'En attente' | 'Acceptée' | 'Refusée' | 'Livrée';
  amount: string;
  items: string;
};

export type ProductReport = {
  id: number;
  productName: string;
  producerName: string;
  reason: string;
  description: string;
  reporterName: string;
  createdAt: Date;
  status: 'En attente' | 'Traité';
};

export type DemoNotification = {
  id: string;
  recipient: 'admin' | 'farmer';
  title: string;
  message: string;
  createdAt: Date;
  read: boolean;
};

@Injectable({ providedIn: 'root' })
export class DemoMarketplaceService {
  readonly productReports: ProductReport[] = [];
  readonly notifications: DemoNotification[] = [];
  private nextReportId = Date.now();

  readonly farmerProducts: StockProduct[] = [
    { id: 'onions', name: 'Oignons violets', category: 'Légumes', description: '', price: 500, wholesalePrice: 400, total: 50, sold: 32, remaining: 18, unit: 'kg', location: 'Thiès, Sénégal', photoName: '', state: 'En ligne', tone: 'green' },
    { id: 'mangoes', name: 'Mangues', category: 'Fruits', description: '', price: 800, wholesalePrice: 700, total: 20, sold: 18, remaining: 2, unit: 'kg', location: 'Thiès, Sénégal', photoName: '', state: 'Stock faible', tone: 'orange' },
    { id: 'mil', name: 'Mil', category: 'Céréales', description: '', price: 300, wholesalePrice: 250, total: 100, sold: 100, remaining: 0, unit: 'kg', location: 'Thiès, Sénégal', photoName: '', state: 'Indisponible', tone: 'gray' },
  ];

  readonly cartItems: CartItem[] = [
    { name: 'Tomate fraîche', unitPrice: 1000, unitLabel: '1 000 FCFA / kg', quantity: 2, image: '/assets/maquette/f_tomate.jpg' },
    { name: 'Oignon local', unitPrice: 700, unitLabel: '700 FCFA / kg', quantity: 1, image: '/assets/maquette/oignon.jpg' },
    { name: 'Carotte', unitPrice: 900, unitLabel: '900 FCFA / kg', quantity: 1, image: '/assets/maquette/carotte.jpg' },
  ];

  readonly products: MarketplaceProduct[] = [
    { name: 'Tomate fraîche', category: 'Légumes', price: 1000, promotionPrice: 850, unit: 'kg', image: '/assets/maquette/tomate.jpg', producer: 'Ferme NDIAW' },
    { name: 'Oignon local', category: 'Légumes', price: 700, unit: 'kg', image: '/assets/maquette/oignon.jpg', producer: 'Ferme NDIAW' },
    { name: 'Piment frais', category: 'Épices', price: 1200, unit: 'kg', image: '/assets/maquette/piment.jpg', producer: 'Jardin de Coumba' },
    { name: 'Carotte', category: 'Légumes', price: 900, unit: 'kg', image: '/assets/maquette/carotte.jpg', producer: 'Jardin de Coumba' },
    { name: 'Chou vert', category: 'Légumes', price: 800, unit: 'pièce', image: '/assets/maquette/chou.jpg', producer: 'Ferme NDIAW' },
    { name: 'Aubergine', category: 'Légumes', price: 1100, unit: 'kg', image: '/assets/maquette/aubergine.jpg', producer: 'Jardin de Coumba' },
    { name: 'Mangue locale', category: 'Fruits', price: 1500, promotionPrice: 1250, unit: 'kg', image: '/assets/maquette/f_mangue.jpg', producer: 'Vergers du Saloum' },
    { name: 'Riz étuvé', category: 'Céréales', price: 800, unit: 'kg', image: '/assets/maquette/f_riz.jpg', producer: 'Ferme NDIAW' },
    { name: 'Manioc local', category: 'Tubercules', price: 600, unit: 'kg', image: '/assets/manioc%20local.png', producer: 'Jardin de Coumba' },
    { name: 'Piment doux', category: 'Épices', price: 400, unit: 'kg', image: '/assets/maquette/f_piment.jpg', producer: 'Jardin de Coumba' },
    { name: 'Oignon rouge', category: 'Légumes', price: 950, unit: 'kg', image: '/assets/maquette/f_oignon.jpg', producer: 'Vergers du Saloum' },
  ];

  readonly producers: MarketplaceProducer[] = [
    { name: 'Ferme NDIAW', location: 'Saint-Louis, Sénégal', description: 'Des légumes frais et du riz cultivés avec soin.', productCount: 4, image: '/assets/maquette/avatar.jpg' },
    { name: 'Jardin de Coumba', location: 'Thiès, Sénégal', description: 'Une sélection locale de légumes et d’épices.', productCount: 5, image: '/assets/profil/6183e.png' },
    { name: 'Vergers du Saloum', location: 'Kaolack, Sénégal', description: 'Fruits de saison et récoltes du terroir.', productCount: 2, image: '/assets/maquette/f_mangue.jpg' },
  ];

  readonly promotions = [
    { productName: 'Tomate fraîche', label: 'Offre de la semaine' },
    { productName: 'Mangue locale', label: 'Récolte de saison' },
  ];

  readonly contactMessages: Array<{ name: string; email: string; subject: string; message: string }> = [];

  readonly clientOrders: ClientOrder[] = [
    { reference: '#CMD-2024-00125', date: '20 Mai 2024', status: 'En attente', amount: '3 600 FCFA', items: 'Tomate fraîche, Oignon local' },
    { reference: '#CMD-2024-00110', date: '12 Mai 2024', status: 'Acceptée', amount: '2 800 FCFA', items: 'Mangue locale, Riz étuvé' },
    { reference: '#CMD-2024-00098', date: '05 Mai 2024', status: 'Acceptée', amount: '3 200 FCFA', items: 'Oignon local, Carotte' },
    { reference: '#CMD-2024-00085', date: '28 Avril 2024', status: 'Refusée', amount: '1 500 FCFA', items: 'Piment frais' },
  ];

  readonly favorites = new Set<string>();

  reportProduct(report: Omit<ProductReport, 'id' | 'createdAt' | 'status'>): ProductReport {
    const savedReport: ProductReport = {
      ...report,
      id: this.nextReportId++,
      createdAt: new Date(),
      status: 'En attente',
    };
    this.productReports.unshift(savedReport);

    const timestamp = savedReport.id.toString();
    this.notifications.unshift(
      {
        id: `${timestamp}-admin`,
        recipient: 'admin',
        title: 'Nouveau signalement produit',
        message: `${report.productName} a été signalé : ${report.reason}.`,
        createdAt: savedReport.createdAt,
        read: false,
      },
      {
        id: `${timestamp}-farmer`,
        recipient: 'farmer',
        title: 'Votre produit a été signalé',
        message: `${report.productName} (${report.producerName}) a été signalé : ${report.reason}.`,
        createdAt: savedReport.createdAt,
        read: false,
      },
    );

    return savedReport;
  }

  updateProductReportStatus(id: number, status: ProductReport['status']): void {
    const report = this.productReports.find((item) => item.id === id);
    if (report) {
      report.status = status;
    }
  }

  removeProductReport(id: number): void {
    const index = this.productReports.findIndex((report) => report.id === id);
    if (index >= 0) {
      this.productReports.splice(index, 1);
    }
  }

  notificationsFor(recipient: DemoNotification['recipient']): DemoNotification[] {
    return this.notifications.filter((notification) => notification.recipient === recipient);
  }

  markNotificationsRead(recipient: DemoNotification['recipient']): void {
    for (const notification of this.notifications) {
      if (notification.recipient === recipient) {
        notification.read = true;
      }
    }
  }

  saveContactMessage(message: { name: string; email: string; subject: string; message: string }): void {
    this.contactMessages.push({ ...message });
  }

  addToCart(item: CartItem): void {
    const existing = this.cartItems.find((cartItem) => cartItem.name === item.name);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      this.cartItems.push({ ...item });
    }
  }

  placeOrder(subtotal: number): void {
    const reference = `#CMD-${Date.now()}`;
    this.clientOrders.unshift({
      reference,
      date: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date()),
      status: 'En attente',
      amount: `${(subtotal + 500).toLocaleString('fr-FR')} FCFA`,
      items: this.cartItems.map((item) => `${item.name} (${item.quantity} ${item.unitLabel.split('/').pop()?.trim() ?? ''})`).join(', '),
    });
    this.cartItems.splice(0);
  }

  removeFarmerProduct(id: string): void {
    const index = this.farmerProducts.findIndex((product) => product.id === id);
    if (index >= 0) {
      this.farmerProducts.splice(index, 1);
    }
  }

  saveFarmerProduct(product: Omit<StockProduct, 'id' | 'sold' | 'state' | 'tone'>, id: string | null, draft: boolean): void {
    const existingIndex = id ? this.farmerProducts.findIndex((item) => item.id === id) : -1;
    const previous = existingIndex >= 0 ? this.farmerProducts[existingIndex] : undefined;
    const sold = Math.min(previous?.sold ?? 0, product.total);
    const remaining = Math.max(0, product.total - sold);
    const saved: StockProduct = {
      ...product,
      id: previous?.id ?? `product-${Date.now()}`,
      sold,
      remaining,
      state: draft ? 'Brouillon' : remaining === 0 ? 'Indisponible' : remaining < 5 ? 'Stock faible' : 'En ligne',
      tone: draft || remaining === 0 ? 'gray' : remaining < 5 ? 'orange' : 'green',
    };

    if (existingIndex >= 0) {
      this.farmerProducts[existingIndex] = saved;
    } else {
      this.farmerProducts.unshift(saved);
    }
  }
}
