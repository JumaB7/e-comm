import { routes } from '../../app.routes';
import { adminGuard } from '../../services/admin.guard';

describe('stock route', () => {
  const admin = routes.find((route) => route.path === 'admin');

  it('opens stock without the staff sign-in guard', () => {
    expect(admin?.canActivate ?? []).not.toContain(adminGuard);
    const stock = admin?.children?.find((route) => route.path === 'stock');
    expect(stock?.canActivate ?? []).not.toContain(adminGuard);
  });

  it('still asks for staff sign-in on the other staff pages', () => {
    for (const path of ['orders', 'orders/:id', 'products', 'sales']) {
      const child = admin?.children?.find((route) => route.path === path);
      expect(child?.canActivate ?? []).toContain(adminGuard);
    }
  });
});
