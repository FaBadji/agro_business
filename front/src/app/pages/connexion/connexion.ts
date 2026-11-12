import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService, dashboardRouteForRole } from '../../services/auth';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './connexion.html',
})
export class ConnexionComponent implements OnInit {
  readonly form = { identifier: '', password: '' };
  showPassword = false;
  rememberMe = false;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    // Si on vient de s'inscrire, le numéro de téléphone est pré-rempli
    // (ex : /connexion?telephone=776667788)
    this.route.queryParamMap.subscribe((params) => {
      const telephone = params.get('telephone');
      if (telephone) {
        this.form.identifier = telephone;
      }
      if (params.get('verification') === 'indisponible') {
        this.errorMessage = 'Impossible de vérifier votre session. Vérifiez que le serveur est disponible, puis réessayez.';
      }
    });
  }

  login(loginForm: NgForm): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (loginForm.invalid) {
      this.errorMessage = 'Saisissez votre téléphone et votre mot de passe.';
      return;
    }

    // Appel POST http://localhost:8000/api/login
    this.loading = true;
    this.api.login(this.form.identifier.trim(), this.form.password).subscribe({
      next: (response) => {
        this.loading = false;
        // On garde l'utilisateur + le token Sanctum dans le localStorage
        this.auth.setSession(response.user, response.token);
        this.successMessage = `Connexion réussie. Bonjour ${response.user.prenom ?? response.user.nom} !`;
        void this.router.navigate([dashboardRouteForRole(response.user.role?.nom)]);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message ?? 'Identifiants incorrects ou serveur injoignable.';
      },
    });
  }

  showPasswordHelp(): void {
    this.errorMessage = 'La récupération du mot de passe sera disponible prochainement.';
    this.successMessage = '';
  }

  showGoogleNotice(): void {
    this.errorMessage = 'La connexion Google n’est pas encore activée.';
    this.successMessage = '';
  }
}
