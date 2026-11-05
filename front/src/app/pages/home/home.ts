import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styles: []
})
export class HomeComponent {
  readonly categories = [
    { name: 'Légumes', icon: '/assets/home/8b4ff.svg', iconBackground: '#e8f5e9', filter: 'Légumes' },
    { name: 'Fruits', icon: '/assets/home/41540.svg', iconBackground: '#fff3e0', filter: 'Fruits' },
    { name: 'Céréales', icon: '/assets/home/9c90f.svg', iconBackground: '#fffde7', filter: 'Céréales' },
    { name: 'Tubercules', icon: '/assets/home/406a4.svg', iconBackground: '#efebe9', filter: 'Tubercules' },
    { name: 'Élevage', icon: '/assets/home/fe111.svg', iconBackground: '#eceff1', filter: null },
    { name: 'Autres', icon: '/assets/home/516f4.svg', iconBackground: '#f3e5f5', filter: 'Autres' },
  ];

  readonly benefits = [
    {
      title: 'Produits de qualité',
      description: 'Provenant directement de coopératives agricoles vérifiées.',
    },
    {
      title: 'Prix justes',
      description: 'Sans intermédiaires superflus pour maximiser vos marges.',
    },
    {
      title: 'Paiement sécurisé',
      description: 'Transactions protégées et garanties 100% sécurisées.',
    },
    {
      title: 'Livraison rapide',
      description: 'Logistique optimisée pour préserver la fraîcheur de vos commandes.',
    },
  ];
}
