import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.html',
  imports: [FormsModule, CommonModule],
})
export class ProfilComponent implements OnInit {
  user: any = null;
  initial = '';
  message = '';
  data = { nom: '', prenom: '', telephone: '', adresse: '' };

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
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

  sauvegarder() {
    const updated = { ...this.user, ...this.data };
    localStorage.setItem('user', JSON.stringify(updated));
    this.message = 'Profil mis à jour localement.';
    setTimeout(() => (this.message = ''), 3000);
  }

  deconnecter(): void {
    this.auth.clear();
    void this.router.navigate(['/connexion']);
  }
}
