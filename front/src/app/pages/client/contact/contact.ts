import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientHeaderComponent } from '../../../components/client-header/client-header';
import { ClientNavComponent } from '../../../components/client-nav/client-nav';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-contact-client',
  standalone: true,
  imports: [FormsModule, ClientHeaderComponent, ClientNavComponent],
  templateUrl: './contact.html',
})
export class ContactClientComponent {
  form = { nom: '', email: '', sujet: '', message: '' };
  submitted = false;
  sending = false;
  sendError = '';

  constructor(
    private readonly api: ApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /** POST /api/contact — le message est enregistré dans la table messages_contact. */
  submitMessage(): void {
    const nom = this.form.nom.trim();
    const email = this.form.email.trim();
    const message = this.form.message.trim();
    if (!nom || !email || !message) {
      this.sendError = 'Le nom, l’email et le message sont obligatoires.';
      return;
    }

    this.sendError = '';
    this.sending = true;
    this.api
      .contacter({
        nom,
        email,
        sujet: this.form.sujet.trim() || undefined,
        message,
      })
      .subscribe({
        next: () => {
          this.sending = false;
          this.submitted = true;
          this.form = { nom: '', email: '', sujet: '', message: '' };
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.sending = false;
          this.sendError = error.error?.message ?? 'L’envoi du message a échoué côté serveur.';
          this.cdr.markForCheck();
        },
      });
  }
}
