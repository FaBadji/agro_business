import { ChangeDetectorRef, Component, DestroyRef, Input, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-client-header',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './client-header.html',
})
export class ClientHeaderComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  @Input() compact = false;
  @Input() compactHeight = 80;
  @Input() searchIcon = 'search';
  @Input() searchPlaceholder = 'Rechercher un produit...';

  searchTerm = '';
  cartCount = 0;

  constructor(
    private readonly router: Router,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.api.panierCount$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((count) => {
        this.cartCount = count;
        this.cdr.markForCheck();
      });

    // Le badge du panier reflète le panier réel du client (GET /api/panier)
    if (this.auth.getToken().length > 0) {
      this.api.panier().subscribe({
        next: (response) => {
          this.cartCount = response.panier.produits.length;
          this.api.setPanierCount(this.cartCount);
          this.cdr.markForCheck();
        },
        error: () => {
          this.cartCount = 0;
          this.api.setPanierCount(0);
          this.cdr.markForCheck();
        },
      });
    }
  }

  search(): void {
    void this.router.navigate(['/client/produits'], {
      queryParams: this.searchTerm.trim() ? { search: this.searchTerm.trim() } : {},
    });
  }
}
