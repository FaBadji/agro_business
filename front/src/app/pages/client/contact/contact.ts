import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { DemoMarketplaceService } from '../../../services/demo-marketplace.service';

@Component({
  selector: 'app-contact-client',
  standalone: true,
  imports: [FormsModule, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './contact.html',
})
export class ContactClientComponent {
  form = { name: '', email: '', subject: '', message: '' };
  submitted = false;

  constructor(private readonly marketplace: DemoMarketplaceService) {}

  submitMessage(): void {
    this.marketplace.saveContactMessage(this.form);
    this.submitted = true;
    this.form = { name: '', email: '', subject: '', message: '' };
  }
}
