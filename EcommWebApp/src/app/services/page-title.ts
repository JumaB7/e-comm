export const SHOP_NAME = 'Veld Supply';

const CATEGORIES = ['Optics', 'Apparel', 'Knives', 'Camp', 'Packs'];

export function pageTitle(name: string | null | undefined): string {
  const trimmed = clean(name);
  return trimmed ? `${trimmed} | ${SHOP_NAME}` : SHOP_NAME;
}

export function categoryLabel(value: string | null | undefined): string {
  const trimmed = clean(value);
  if (!trimmed) {
    return '';
  }
  return CATEGORIES.find((item) => item.toLowerCase() === trimmed.toLowerCase()) ?? trimmed;
}

function clean(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 120)
    .trim();
}
