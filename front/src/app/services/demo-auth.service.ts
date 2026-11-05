import { Injectable } from '@angular/core';

export interface DemoAccount {
  fullName: string;
  address: string;
  phone: string;
  password: string;
  role: 'Producteur' | 'Client';
}

@Injectable({ providedIn: 'root' })
export class DemoAuthService {
  private readonly accounts: DemoAccount[] = [];

  register(account: DemoAccount): 'created' | 'duplicate' {
    const phone = this.normalizePhone(account.phone);
    const alreadyExists = this.accounts.some(
      (saved) => phone.length > 0 && this.normalizePhone(saved.phone) === phone,
    );

    if (alreadyExists) {
      return 'duplicate';
    }

    this.accounts.push({ ...account, address: account.address.trim() });
    return 'created';
  }

  login(identifier: string, password: string): DemoAccount | null {
    const normalizedPhone = this.normalizePhone(identifier);

    return (
      this.accounts.find(
        (account) =>
          normalizedPhone.length > 0 &&
          this.normalizePhone(account.phone) === normalizedPhone &&
          account.password === password,
      ) ?? null
    );
  }

  private normalizePhone(value: string): string {
    return value.replace(/\D/g, '');
  }
}
