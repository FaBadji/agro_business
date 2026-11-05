import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-tableau-bord-client',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './tableau-bord-client.html',
  styleUrl: './tableau-bord-client.scss',
})
export class TableauBordClientComponent {
  /** Catégories populaires : l'icône "Autres" est dessinée en CSS, le reste utilise les emoji de la maquette. */
  categories: Array<{ label: string; icon: string | 'grid' }> = [
    { label: 'Légumes', icon: '🥬' },
    { label: 'Fruits', icon: '🍅' },
    { label: 'Céréales', icon: '🌾' },
    { label: 'Tubercules', icon: '🥭' },
    { label: 'Épices', icon: '🌶️' },
    { label: 'Autres', icon: 'grid' },
  ];

  featured = [
    { name: 'Tomate fraîche', price: '1 000 FCFA / kg', image: 'assets/maquette/f_tomate.jpg' },
    { name: 'Mangue locale', price: '1 500 FCFA / kg', image: 'assets/maquette/f_mangue.jpg' },
    { name: 'Riz étuvé', price: '800 FCFA / kg', image: 'assets/maquette/f_riz.jpg' },
    { name: 'Oignon local', price: '700 FCFA / kg', image: 'assets/maquette/f_oignon.jpg' },
    { name: 'Piment frais', price: '1 200 FCFA / kg', image: 'assets/maquette/f_piment.jpg' },
  ];

  readonly heroSlides = [
    { image: 'assets/maquette/hero.jpg', alt: 'Panier de légumes frais dans un champ' },
    { image: 'assets/maquette/f_mangue.jpg', alt: 'Mangues fraîches de producteurs locaux' },
    { image: 'assets/maquette/f_riz.jpg', alt: 'Riz local récolté au Sénégal' },
  ];
  activeHero = 0;

  /** Barre d'arguments : icônes traitées en SVG dans le gabarit. */
  perks = [
    { title: 'Livraison rapide', detail: 'Chez vous en 24h – 48h', icon: 'truck' },
    { title: 'Produits de qualité', detail: 'Fraîcheur garantie', icon: 'award' },
    { title: 'Paiement sécurisé', detail: '100% sécurisé', icon: 'lock' },
  ];

  constructor(private readonly marketplace: DemoMarketplaceService) {}

  isFavorite(name: string): boolean {
    return this.marketplace.favorites.has(name);
  }

  toggleFavorite(name: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isFavorite(name)) {
      this.marketplace.favorites.delete(name);
    } else {
      this.marketplace.favorites.add(name);
    }

  }

  selectHero(index: number): void {
    this.activeHero = index;
  }
}
