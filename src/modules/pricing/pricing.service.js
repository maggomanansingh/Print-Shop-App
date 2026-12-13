import { z } from 'zod';

// Print settings sent by the client. We validate them, but we never trust
// any price the client sends: the server always recalculates.
export const printSettingsSchema = z
  .object({
    copies: z.number().int().min(1).max(100),
    pageRange: z
      .object({ from: z.number().int().min(1), to: z.number().int().min(1) })
      .refine((r) => r.from <= r.to, 'pageRange.from must be <= pageRange.to')
      .optional(),
    colour: z.boolean(),
    sides: z.enum(['single', 'double']),
  })
  .strict();

export class PricingError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'PricingError';
    this.code = code;
  }
}

/**
 * Pure function: no database, no network. Easy to test.
 * @param {object} args
 * @param {number} args.documentPages total pages in the uploaded PDF
 * @param {object} args.settings print settings (validated with printSettingsSchema)
 * @param {Array<{colour:boolean, sides:string, price_per_page_paise:number}>} args.priceRules the shop's rules
 * @returns {{pagesPrinted:number, pricePerPagePaise:number, amountPaise:number}}
 */
export function calculatePrice({ documentPages, settings, priceRules }) {
  const s = printSettingsSchema.parse(settings);

  const from = s.pageRange?.from ?? 1;
  const to = s.pageRange?.to ?? documentPages;
  if (to > documentPages) {
    throw new PricingError('page_range_out_of_bounds', `Page range ends at ${to} but the document has ${documentPages} pages`);
  }

  const rule = priceRules.find((r) => r.colour === s.colour && r.sides === s.sides);
  if (!rule) {
    throw new PricingError('option_not_offered', 'This shop does not offer that colour/sides option');
  }

  // Charge per sheet-page as the shop defines it: pages in range x copies.
  const pagesPrinted = (to - from + 1) * s.copies;
  const amountPaise = pagesPrinted * rule.price_per_page_paise; // integer x integer, stays exact

  return { pagesPrinted, pricePerPagePaise: rule.price_per_page_paise, amountPaise };
}
