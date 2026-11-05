import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-farmer-shell',
  standalone: true,
  imports: [NgClass, RouterLink],
  templateUrl: './farmer-shell.html',
})
export class FarmerShellComponent {
  @Input() activePage = '';
  @Input() title = '';

  readonly navigation = [
    { label: 'Tableau de bord', page: 'dashboard', link: '/agriculteur' },
    { label: 'Mes produits', page: 'products', link: '/agriculteur/produits' },
    { label: 'Mes commandes', page: 'orders', link: '/agriculteur/commandes' },
    { label: 'Mon profil', page: 'profile', link: '/agriculteur/profil' },
  ];
}
