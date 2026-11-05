import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';

@Component({
  selector: 'app-a-propos',
  standalone: true,
  imports: [RouterLink, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './a-propos.html',
})
export class AProposComponent {}
