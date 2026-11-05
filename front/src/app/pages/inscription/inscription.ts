import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DemoAuthService, DemoAccount } from '../../services/demo-auth.service';

type AccountRole = DemoAccount['role'];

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
  successMessage = '';
  errorMessage = '';

  constructor(private readonly demoAuth: DemoAuthService) {}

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

    const account: DemoAccount = {
      fullName: this.form.fullName.trim(),
      address: this.form.address.trim(),
      phone: this.form.phone.trim(),
      password: this.form.password,
      role: this.form.role,
    };

    if (this.demoAuth.register(account) === 'duplicate') {
      this.errorMessage = 'Un compte avec ce numéro existe déjà dans cette session.';
      return;
    }

    this.successMessage = `Votre compte ${account.role} a été créé. Vous pouvez maintenant vous connecter.`;
    registrationForm.resetForm({
      fullName: '',
      address: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'Producteur',
      acceptedTerms: false,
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
