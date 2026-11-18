import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { ApiService, ApiProduit } from '../../../services/api.service';
import { imageUrl } from '../../../services/produit.mapper';

interface ProducerCard {
  name: string;
  location: string;
  description: string;
  productCount: number;
  image: string;
}

@Component({
  selector: 'app-producteurs',
  standalone: true,
  imports: [FormsModule, RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './producteurs.html',
})
export class ProducteursComponent implements OnInit {
  searchTerm = '';
  loading = true;
  loadError = '';

  /** Producteurs réels, déduits du catalogue GET /api/produits (regroupé par agriculteur). */
  producers: ProducerCard[] = [];

  constructor(
    private readonly api: ApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.api.produits().subscribe({
      next: (response) => {
        this.producers = this.construireProducteurs(response.data);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'Impossible de charger les producteurs. Vérifiez que le serveur backend est démarré.';
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * GET /api/produits renvoie le catalogue avec l'agriculteur de chaque produit :
   * on regroupe les produits par producteur pour construire les fiches.
   */
  private construireProducteurs(produits: ApiProduit[]): ProducerCard[] {
    const parProducteur = new Map<string, ApiProduit[]>();
    for (const produit of produits) {
      const nom = produit.agriculteur
        ? `${produit.agriculteur.prenom ?? ''} ${produit.agriculteur.nom ?? ''}`.trim()
        : 'Producteur local';
      const groupe = parProducteur.get(nom) ?? [];
      groupe.push(produit);
      parProducteur.set(nom, groupe);
    }

    return [...parProducteur.entries()].map(([name, produitsProducteur]) => {
      const regions = [
        ...new Set(
          produitsProducteur
            .map((produit) => produit.region?.trim())
            .filter((region): region is string => !!region),
        ),
      ];
      const nomsProduits = produitsProducteur
        .slice(0, 3)
        .map((produit) => produit.nom);
      const avecImage = produitsProducteur.find((produit) => !!produit.image?.trim());

      return {
        name,
        location: regions.join(', ') || 'Sénégal',
        description: `Propose : ${nomsProduits.join(', ')}`,
        productCount: produitsProducteur.length,
        image: avecImage ? imageUrl(avecImage) : '/assets/maquette/avatar.jpg',
      };
    });
  }

  get filteredProducers(): ProducerCard[] {
    const query = this.searchTerm.trim().toLocaleLowerCase('fr');
    return this.producers.filter((producer) =>
      `${producer.name} ${producer.location} ${producer.description}`.toLocaleLowerCase('fr').includes(query),
    );
  }
}
