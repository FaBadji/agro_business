import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FarmerShellComponent } from '../../../components/farmer-shell/farmer-shell';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-profil-agriculteur',
  standalone: true,
  imports: [FormsModule, RouterLink, FarmerShellComponent],
  templateUrl: './profil-agriculteur.html',
  styleUrl: './profil-agriculteur.scss',
})
export class ProfilAgriculteurComponent {
  editMode = false;
  profile = {
    fullName: 'Mohamed Diop',
    email: '',
    phone: '+221 77 000 00 00',
    address: 'Thiès, Sénégal',
  };

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  get profileRows(): Array<{ label: string; value: string; badge?: boolean }> {
    return [
      { label: 'Nom complet', value: this.profile.fullName },
      { label: 'Email', value: this.profile.email || 'À renseigner' },
      { label: 'Téléphone', value: this.profile.phone },
      { label: 'Adresse', value: this.profile.address },
      { label: 'Type de profil', value: 'Agriculteur · Producteur', badge: true },
    ];
  }

  saveProfile(): void {
    this.profile.fullName = this.profile.fullName.trim();
    this.profile.email = this.profile.email.trim();
    this.profile.phone = this.profile.phone.trim();
    this.profile.address = this.profile.address.trim();
    this.editMode = false;
  }

  logout(): void {
    this.auth.clear();
    void this.router.navigate(['/']);
  }
}
