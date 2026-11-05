import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { DemoMarketplaceService, CartItem } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-panier',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent],
  templateUrl: './panier.html',
  styleUrl: './panier.scss',
})
export class PanierComponent {
  items: CartItem[];
  orderMessage = '';

  constructor(private readonly marketplace: DemoMarketplaceService) {
    this.items = marketplace.cartItems;
  }

  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  get total(): number {
    return this.subtotal + this.deliveryFee;
  }

  get deliveryFee(): number {
    return this.items.length === 0 ? 0 : 500;
  }

  changeQuantity(item: CartItem, delta: number): void {
    item.quantity = Math.max(1, item.quantity + delta);
  }

  removeItem(item: CartItem): void {
    const index = this.items.indexOf(item);
    if (index >= 0) {
      this.items.splice(index, 1);
    }
  }

  formatPrice(amount: number): string {
    return `${amount.toLocaleString('fr-FR')} FCFA`;
  }

  placeOrder(): void {
    if (this.items.length === 0) {
      return;
    }
    this.marketplace.placeOrder(this.subtotal);
    this.orderMessage = 'Votre commande a été enregistrée.';
  }
}
