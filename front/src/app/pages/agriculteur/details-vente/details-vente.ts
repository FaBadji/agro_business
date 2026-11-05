import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';

type LotState = 'En ligne' | 'Stock faible' | 'Indisponible';
type LotFilter = 'Tous les lots' | 'En ligne' | 'Stock faible' | 'Indisponible';

@Component({
  selector: 'app-details-vente',
  standalone: true,
  imports: [FormsModule, RouterLink, FarmerShellComponent],
  templateUrl: './details-vente.html',
  styleUrl: './details-vente.scss',
})
export class DetailsVenteComponent {
  filters: LotFilter[] = ['Tous les lots', 'En ligne', 'Stock faible', 'Indisponible'];
  activeFilter: LotFilter = 'Tous les lots';
  searchTerm = '';
  sortAscending = true;
  lots: Array<{ name: string; initial: number; sold: number; remaining: number; progress: number; price: string; state: LotState }> = [
    { name: 'Oignons violets', initial: 50, sold: 32, remaining: 18, progress: 64, price: '500 FCFA/kg', state: 'En ligne' },
    { name: 'Mangues', initial: 20, sold: 18, remaining: 2, progress: 90, price: '800 FCFA/kg', state: 'Stock faible' },
    { name: 'Mil', initial: 100, sold: 100, remaining: 0, progress: 100, price: '300 FCFA/kg', state: 'Indisponible' },
  ];

  get filteredLots() {
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    return this.lots
      .filter((lot) => (this.activeFilter === 'Tous les lots' || lot.state === this.activeFilter) && (!query || lot.name.toLocaleLowerCase('fr').includes(query)))
      .sort((first, second) => this.sortAscending
        ? first.name.localeCompare(second.name, 'fr')
        : second.name.localeCompare(first.name, 'fr'));
  }

  setFilter(filter: LotFilter): void {
    this.activeFilter = filter;
  }

  getLotCount(filter: LotFilter): number {
    return filter === 'Tous les lots' ? this.lots.length : this.lots.filter((lot) => lot.state === filter).length;
  }

  toggleSort(): void {
    this.sortAscending = !this.sortAscending;
  }
}
