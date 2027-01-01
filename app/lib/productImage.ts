/**
 * Picks a picture for a product. A real photo (image_url) always wins; otherwise we fall back
 * to an illustration chosen from the product's own words.
 * Keep the rules identical to kbiz-admin/src/lib/productImage.ts.
 */
export interface PicturedProduct {
  name: string;
  category?: string | null;
  unit?: string | null;
  colour?: string | null;
  imageUrl?: string | null;
}

const TOOLS = /\b(brush(es)?|rollers?|sandpaper|thinner)\b/;

const ITEM_RULES: [RegExp, string][] = [
  [/\b(feeds?|mash|concentrate)\b/, "feed"],
  [/\beggs?\b/, "eggs"],
  [/\b(birds?|chickens?|hens?|broilers?|layers?|cockerels?|turkeys?|chicks?)\b/, "live-bird"],
  [/\b(fish(es)?|catfish|tilapia|fingerlings?)\b/, "fish"],
  [/\b(maize|corn)\b/, "maize"],
  [/\btomato(es)?\b/, "tomatoes"],
  [/\b(peppers?|tatashe|rodo|chill?i(es)?)\b/, "peppers"],
  [/\b(rice|beans|sorghum|millet|guinea corn|soya|soybeans?|grains?|wheat|groundnuts?)\b/, "grain"],
];

const COLOUR_RULES: [RegExp, string][] = [
  [/\b(red|maroon|burgundy|terracotta|brown|pink|orange)\b/, "paint-red"],
  [/\b(blue|navy|turquoise|teal|aqua)\b/, "paint-blue"],
  [/\b(green|olive|lime|mint)\b/, "paint-green"],
  [/\b(yellow|gold|golden|mustard)\b/, "paint-yellow"],
];

export function illustrationKey(product: PicturedProduct): string {
  const own = `${product.name} ${product.category ?? ""}`.toLowerCase();
  const unit = (product.unit ?? "").toLowerCase();

  if (TOOLS.test(own)) return "tools";
  const isPaint = /\b(paints?|emulsion|gloss|satin|primer|undercoat)\b/.test(own);
  if (!isPaint) {
    // "guinea corn" is a grain, so it must be tested before "corn"
    if (/\bguinea corn\b/.test(own)) return "grain";
    const hit = ITEM_RULES.find(([pattern]) => pattern.test(own));
    if (hit) return hit[1];
  }
  if (isPaint || /\bpaint/.test(unit)) {
    const colour = (product.colour || product.name).toLowerCase();
    return COLOUR_RULES.find(([pattern]) => pattern.test(colour))?.[1] ?? "paint-white";
  }
  if (/\bpoultry\b/.test(unit)) return "live-bird";
  if (/\bfish/.test(unit)) return "fish";
  return "basket";
}

export function illustrationUrl(product: PicturedProduct): string {
  return `/images/products/${illustrationKey(product)}.svg`;
}

export function unitImageUrl(slugOrName: string): string {
  const unit = slugOrName.toLowerCase();
  let key = "new-business";
  if (/paint/.test(unit)) key = "paint-shop";
  else if (/poultry|egg|chicken/.test(unit)) key = "poultry";
  else if (/fish/.test(unit)) key = "fish-farm";
  else if (/crop|farm|produce/.test(unit)) key = "crop-farm";
  return `/images/web/unit-${key}.svg`;
}
