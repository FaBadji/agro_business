import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-farmer-shell',
  standalone: true,
  imports: [NgClass, RouterLink],
  templateUrl: './farmer-shell.html',
})
export class FarmerShellComponent {
  @Input() activePage = '';
  @Input() title = '';

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  logout(): void {
    this.api.logout().subscribe({
      next: () => this.finishLogout(),
      error: () => this.finishLogout(),
    });
  }

  private finishLogout(): void {
    this.auth.clear();
    void this.router.navigate(['/']);
  }

  readonly navigation = [
    { label: 'Tableau de bord', page: 'dashboard', link: '/agriculteur' },
    { label: 'Mes produits', page: 'products', link: '/agriculteur/produits' },
    { label: 'Mes commandes', page: 'orders', link: '/agriculteur/commandes' },
    { label: 'Mon profil', page: 'profile', link: '/agriculteur/profil' },
  ];
}
