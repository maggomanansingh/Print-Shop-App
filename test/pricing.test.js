import { describe, it, expect } from 'vitest';
import { calculatePrice, PricingError } from '../src/modules/pricing/pricing.service.js';

const rules = [{ colour: false, sides: 'single', price_per_page_paise: 200 }]; // Rs. 2 per page

const base = { documentPages: 10, priceRules: rules };

describe('calculatePrice', () => {
  it('charges Rs. 2 per page for a whole B&W document', () => {
    const r = calculatePrice({ ...base, settings: { copies: 1, colour: false, sides: 'single' } });
    expect(r).toEqual({ pagesPrinted: 10, pricePerPagePaise: 200, amountPaise: 2000 });
  });

  it('multiplies by copies', () => {
    const r = calculatePrice({ ...base, settings: { copies: 3, colour: false, sides: 'single' } });
    expect(r.amountPaise).toBe(6000);
  });

  it('honours a page range (inclusive)', () => {
    const r = calculatePrice({
      ...base,
      settings: { copies: 1, colour: false, sides: 'single', pageRange: { from: 2, to: 4 } },
    });
    expect(r.pagesPrinted).toBe(3);
    expect(r.amountPaise).toBe(600);
  });

  it('rejects a page range beyond the document', () => {
    expect(() =>
      calculatePrice({ ...base, settings: { copies: 1, colour: false, sides: 'single', pageRange: { from: 1, to: 11 } } }),
    ).toThrow(PricingError);
  });

  it('rejects an option the shop does not offer', () => {
    expect(() => calculatePrice({ ...base, settings: { copies: 1, colour: true, sides: 'single' } })).toThrow(
      /does not offer/,
    );
  });

  it('rejects invalid settings (e.g. zero copies, unknown fields like a client price)', () => {
    expect(() => calculatePrice({ ...base, settings: { copies: 0, colour: false, sides: 'single' } })).toThrow();
    expect(() =>
      calculatePrice({ ...base, settings: { copies: 1, colour: false, sides: 'single', price: 1 } }),
    ).toThrow();
  });
});
