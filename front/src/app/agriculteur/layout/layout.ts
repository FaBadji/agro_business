import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.html',
  styles: [],
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
})
export class LayoutComponent implements OnInit {
  userName = '';
  userInitial = '';
  pageTitle = 'Tableau de bord';

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    const user = this.auth.getUser();
    if (user) {
      this.userName = `${user.prenom} ${user.nom}`;
      this.userInitial = user.prenom?.[0]?.toUpperCase() ?? 'A';
    }
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
