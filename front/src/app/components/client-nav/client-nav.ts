import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-client-nav',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './client-nav.html',
})
export class ClientNavComponent {
  @Input() active = '';

  readonly links = [
    { label: 'Accueil', path: '/client', key: 'home' },
    { label: 'Catégories', path: '/client/produits', key: 'products' },
    { label: 'Mes commandes', path: '/client/commandes', key: 'orders' },
    { label: 'Producteurs', path: '/client/producteurs', key: 'producers' },
    { label: 'Promotions', path: '/client/promotions', key: 'promotions' },
    { label: 'À propos', path: '/client/a-propos', key: 'about' },
    { label: 'Contact', path: '/client/contact', key: 'contact' },
  ];
}
