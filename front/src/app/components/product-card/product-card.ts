import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCardComponent {
  @Input() name: string = '';
  @Input() price: string | number = '';
  @Input() image: string = '';
  /** Prix avant la promotion : affiché barré quand il est supérieur au prix courant. */
  @Input() originalPrice: string | number | null = null;
  /** Pourcentage de baisse affiché dans le badge. */
  @Input() reduction: number = 0;

  get enPromotion(): boolean {
    return this.originalPrice != null && Number(this.originalPrice) > Number(this.price);
  }

  get prixOriginalFormate(): number {
    return Number(this.originalPrice);
  }
}
