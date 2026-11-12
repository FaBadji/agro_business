import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';
import { ApiService } from '../../../services/api.service';
import { produitApiVersClient } from '../../../services/produit.mapper';

@Component({
  selector: 'app-tableau-bord-client',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './tableau-bord-client.html',
  styleUrl: './tableau-bord-client.scss',
})
export class TableauBordClientComponent implements OnInit {
  /** Catégories populaires : l'icône "Autres" est dessinée en CSS, le reste utilise les emoji de la maquette. */
  categories: Array<{ label: string; icon: string | 'grid' }> = [
    { label: 'Légumes', icon: '🥬' },
    { label: 'Fruits', icon: '🍅' },
    { label: 'Céréales', icon: '🌾' },
    { label: 'Tubercules', icon: '🥭' },
    { label: 'Épices', icon: '🌶️' },
    { label: 'Autres', icon: 'grid' },
  ];

  /** Produits mis en avant, chargés depuis GET /api/produits. */
  featured: Array<{ id?: number; name: string; price: string; image: string }> = [];

  readonly heroSlides = [
    { image: 'assets/maquette/hero.jpg', alt: 'Panier de légumes frais dans un champ' },
    { image: 'assets/maquette/f_mangue.jpg', alt: 'Mangues fraîches de producteurs locaux' },
    { image: 'assets/maquette/f_riz.jpg', alt: 'Riz local récolté au Sénégal' },
  ];
  activeHero = 0;

  /** Barre d'arguments : icônes traitées en SVG dans le gabarit. */
  perks = [
        { title: 'Produits de qualité', detail: 'Fraîcheur garantie', icon: 'award' },
    { title: 'Paiement sécurisé', detail: '100% sécurisé', icon: 'lock' },
  ];

  constructor(
    private readonly marketplace: DemoMarketplaceService,
    private readonly api: ApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // GET /api/produits — les 5 premiers produits alimentent la section "Produits vedettes"
    this.api.produits().subscribe({
      next: (response) => {
        this.featured = response.data.slice(0, 5).map((produit) => {
          const mapped = produitApiVersClient(produit);
          return {
            id: mapped.id,
            name: mapped.name,
            price: `${mapped.price.toLocaleString('fr-FR')} FCFA / ${mapped.unit}`,
            image: mapped.image,
          };
        });
        this.cdr.markForCheck();
      },
      error: () => {
        // En cas d'erreur, le tableau reste vide : un message s'affiche dans la grille
        this.cdr.markForCheck();
      },
    });
  }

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
