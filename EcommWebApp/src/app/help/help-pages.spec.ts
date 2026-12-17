import { helpPages, isHelpPageSlug } from './help-pages';

describe('about overview', () => {
  it('tells a new customer what the shop sells and how buying works', () => {
    expect(isHelpPageSlug('about')).toBe(true);
    const page = helpPages.about;
    const text = [page.summary, ...page.sections.flatMap((section) => section.body)].join(' ');
    expect(text).toContain('optics');
    expect(text).toContain('apparel');
    expect(text).toContain('knives');
    expect(text).toContain('camping');
    expect(text).toContain('VAT');
    expect(text).toContain('South Africa');
    expect(text).toContain('Veld Supply');
  });
});
