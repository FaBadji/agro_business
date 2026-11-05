import { TestBed } from '@angular/core/testing';
import { DemoMarketplaceService } from './demo-marketplace.service';

describe('DemoMarketplaceService product reports', () => {
  let marketplace: DemoMarketplaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    marketplace = TestBed.inject(DemoMarketplaceService);
  });

  it('creates a report and notifies the admin and farmer', () => {
    const report = marketplace.reportProduct({
      productName: 'Tomate fraîche',
      producerName: 'Ferme NDIAW',
      reason: 'Produit non conforme',
      description: 'Le produit ne correspond pas à sa description.',
      reporterName: 'Client',
    });

    expect(marketplace.productReports).toContain(report);
    expect(marketplace.notificationsFor('admin')[0].message).toContain('Tomate fraîche');
    expect(marketplace.notificationsFor('farmer')[0].message).toContain('Ferme NDIAW');
    expect(marketplace.notificationsFor('admin')[0].read).toBe(false);
    expect(marketplace.notificationsFor('farmer')[0].read).toBe(false);
  });

  it('marks notifications as read only for the selected recipient', () => {
    marketplace.reportProduct({
      productName: 'Tomate fraîche',
      producerName: 'Ferme NDIAW',
      reason: 'Prix incorrect',
      description: '',
      reporterName: 'Client',
    });

    marketplace.markNotificationsRead('admin');

    expect(marketplace.notificationsFor('admin')[0].read).toBe(true);
    expect(marketplace.notificationsFor('farmer')[0].read).toBe(false);
  });
});
