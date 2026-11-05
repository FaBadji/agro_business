import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DemoAuthService } from '../../services/demo-auth.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './connexion.html',
})
export class ConnexionComponent {
  readonly form = { identifier: '', password: '' };
  showPassword = false;
  rememberMe = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly demoAuth: DemoAuthService,
    private readonly router: Router,
  ) {}

  login(loginForm: NgForm): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (loginForm.invalid) {
      this.errorMessage = 'Saisissez votre téléphone et votre mot de passe.';
      return;
    }

    const account = this.demoAuth.login(this.form.identifier, this.form.password);
    if (!account) {
      this.errorMessage = 'Identifiants incorrects ou compte non créé dans cette session.';
      return;
    }

    this.successMessage = `Connexion de démonstration réussie. Bonjour ${account.fullName} !`;
    void this.router.navigate([account.role === 'Producteur' ? '/agriculteur' : '/client']);
  }

  showPasswordHelp(): void {
    this.errorMessage = 'La récupération du mot de passe sera disponible après la connexion du backend.';
    this.successMessage = '';
  }

  showGoogleNotice(): void {
    this.errorMessage = 'La connexion Google n’est pas activée en mode démonstration.';
    this.successMessage = '';
  }
}
