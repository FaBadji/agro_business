import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-producteurs',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './producteurs.html',
})
export class ProducteursComponent {
  searchTerm = '';

  constructor(private readonly marketplace: DemoMarketplaceService) {}

  get producers() {
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    return this.marketplace.producers.filter((producer) =>
      `${producer.name} ${producer.location} ${producer.description}`.toLocaleLowerCase('fr').includes(query),
    );
  }
}
