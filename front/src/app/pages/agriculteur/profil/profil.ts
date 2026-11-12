import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { ApiService } from '../../../services/api.service';
import type { ApiUser } from '../../../services/api.service';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.html',
  imports: [FormsModule, CommonModule],
})
export class ProfilComponent implements OnInit {
  user: ApiUser | null = null;
  initial = '';
  message = '';
  error = '';
  loading = false;
  data = { nom: '', prenom: '', telephone: '', adresse: '' };

  constructor(
    private auth: AuthService,
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getUser();
    if (this.user) {
      this.data = {
        nom: this.user.nom ?? '',
        prenom: this.user.prenom ?? '',
        telephone: this.user.telephone ?? '',
        adresse: this.user.adresse ?? '',
      };
      this.initial = this.user.prenom?.[0]?.toUpperCase() ?? 'A';
    }
  }

  sauvegarder(): void {
    if (!this.user) {
      this.error = 'Impossible de charger votre profil.';
      return;
    }

    this.loading = true;
    this.message = '';
    this.error = '';
    this.api.updateMe({
      nom: this.data.nom.trim(),
      prenom: this.data.prenom.trim(),
      adresse: this.data.adresse.trim() || null,
    }).subscribe({
      next: (user) => {
        this.user = user;
        this.auth.setSession(user, this.auth.getToken());
        this.initial = user.prenom[0]?.toUpperCase() ?? 'A';
        this.message = 'Profil mis à jour.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.message ?? 'Impossible de mettre à jour votre profil.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  deconnecter(): void {
    // Révoque le token Sanctum côté Laravel (l'échec est ignoré : la session locale est vidée quand même)
    this.api.logout().subscribe({ error: () => undefined });
    this.auth.clear();
    void this.router.navigate(['/']);
  }
}
