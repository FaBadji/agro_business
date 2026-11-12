import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

type AccountRole = 'Producteur' | 'Client';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inscription.html',
})
export class InscriptionComponent {
  readonly roles: AccountRole[] = ['Producteur', 'Client'];
  readonly form = {
    fullName: '',
    address: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'Producteur' as AccountRole,
    acceptedTerms: false,
  };
  showPassword = false;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private readonly api: ApiService, private readonly router: Router) {}

  register(registrationForm: NgForm): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (registrationForm.invalid) {
      this.errorMessage = 'Veuillez compléter correctement tous les champs obligatoires.';
      return;
    }

    if (this.form.password !== this.form.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    // L'API attend nom + prenom séparés : on découpe "Nom complet".
    const parts = this.form.fullName.trim().split(/\s+/);
    const payload = {
      prenom: parts[0] ?? '',
      nom: parts.slice(1).join(' ') || parts[0] || '',
      telephone: this.form.phone.trim(),
      adresse: this.form.address.trim(),
      // L'API attend 'agriculteur' ou 'client' : on traduit le libellé du formulaire.
      role: this.form.role === 'Producteur' ? 'agriculteur' : 'client',
      password: this.form.password,
      password_confirmation: this.form.confirmPassword,
    };

    // Appel POST http://localhost:8000/api/register
    this.loading = true;
    this.api.register(payload).subscribe({
      next: (response) => {
        this.loading = false;
        // Inscription réussie : on dirige tout de suite vers la connexion,
        // en pré-remplissant le numéro de téléphone saisi
        void this.router.navigate(['/connexion'], {
          queryParams: { telephone: payload.telephone },
        });
      },
      error: (error) => {
        this.loading = false;
        // 422 = erreurs de validation Laravel : on les affiche à l'utilisateur
        if (error.status === 422 && error.error?.errors) {
          const messages = Object.values(error.error.errors as Record<string, string[]>)
            .flat()
            .join(' ');
          this.errorMessage = messages;
        } else {
          this.errorMessage =
            error.error?.message ??
            'Impossible de créer le compte. Vérifiez que le serveur backend est démarré.';
        }
      },
    });
  }

  selectRole(role: AccountRole): void {
    this.form.role = role;
  }

  showTermsNotice(event: Event): void {
    event.preventDefault();
    this.errorMessage = 'Les conditions complètes seront ajoutées avant la mise en production.';
  }
}
