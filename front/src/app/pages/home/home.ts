import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { API_BASE_URL, ApiProduit, ApiService } from '../../services/api.service';
import { AuthService, dashboardRouteForRole } from '../../services/auth';
import { ProductCardComponent } from '../../components/product-card/product-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

  /** État de session : redirige les connectés vers leur tableau de bord. */
  isLoggedIn = false;

  /** Données chargées depuis le backend Laravel. */
  produits: ApiProduit[] = [];
  produitsLoading = true;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // En SSR (pré-rendu) on ne charge rien : les appels partent du navigateur.
    if (!isPlatformBrowser(this.platformId)) {
      this.produitsLoading = false;
      return;
    }

    this.auth.verifySession().subscribe({
      next: (user) => {
        this.isLoggedIn = !!user;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoggedIn = false;
        this.cdr.markForCheck();
      },
    });

    // GET http://localhost:8000/api/produits
    this.api.produits().subscribe({
      next: (response) => {
        this.produits = response.data.slice(0, 4);
        this.produitsLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.produitsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /** Image du produit : champ `image` du backend ou image par défaut. */
  produitImage(produit: ApiProduit): string {
    const image = produit.image?.trim();
    if (image) {
      return image.startsWith('http') ? image : `${API_BASE_URL}/storage/${image}`;
    }
    return '/assets/home/d7a88.png';
  }

  /** Petit message d'information (ex : onglet Blog pas encore disponible). */
  notice = '';

  afficherBlog(): void {
    this.auth.verifySession().subscribe({
      next: (user) => {
        this.isLoggedIn = !!user;
        if (!user) return void this.router.navigate(['/inscription']);
        this.notice = 'Le blog arrive bientôt sur Agro-Business !';
        this.cdr.markForCheck();
        setTimeout(() => {
          this.notice = '';
          this.cdr.markForCheck();
        }, 4000);
      },
      error: () => void this.router.navigate(['/inscription']),
    });
  }

  /**
   * Toute navigation déclenchée depuis l'accueil est une "action" :
   * sans session, elle renvoie vers l'inscription, sinon vers la cible.
   */
  allerVers(route: string): void {
    this.auth.verifySession().subscribe({
      next: (user) => {
        this.isLoggedIn = !!user;
        this.cdr.markForCheck();
        void this.router.navigate(user ? [route] : ['/inscription']);
      },
      error: () => void this.router.navigate(['/inscription']),
    });
  }

  /** Raccourci : découvrir / voir les produits. */
  ouvrirProduits(): void {
    this.allerVers('/client/produits');
  }

  /**
   * Boutons "Se connecter" / "S'inscrire" de la navbar :
   * - personne connectée → envoi direct vers son tableau de bord (client, agriculteur ou admin)
   * - sinon → pages d'authentification de la maquette.
   */
  allerVersEspace(): void {
    this.auth.verifySession().subscribe({
      next: (user) => {
        this.isLoggedIn = !!user;
        this.cdr.markForCheck();
        void this.router.navigate(user ? [dashboardRouteForRole(user.role?.nom)] : ['/connexion']);
      },
      error: () => void this.router.navigate(['/connexion']),
    });
  }

  /** Inscription : uniquement pour les visiteurs non connectés. */
  allerVersInscription(): void {
    this.auth.verifySession().subscribe({
      next: (user) => {
        this.isLoggedIn = !!user;
        this.cdr.markForCheck();
        if (user) void this.router.navigate([dashboardRouteForRole(user.role?.nom)]);
        else void this.router.navigate(['/inscription']);
      },
      error: () => void this.router.navigate(['/inscription']),
    });
  }

  /** Ferme une session persistée afin que les actions suivantes demandent une inscription. */
  seDeconnecter(): void {
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    this.isLoggedIn = false;
    this.cdr.markForCheck();
    void this.router.navigateByUrl('/');
  }
}
