import { describe, expect, it } from 'vitest';
import { currencyLabel } from './currencyLabel';

describe('currencyLabel', () => {
  it('localizes toman without depending on letter case or whitespace', () => {
    for (const unit of ['toman', 'TOMAN', ' Toman ', 'تومان']) {
      expect(currencyLabel(unit)).toBe('تومان');
    }
  });
  it('keeps rial distinct and preserves unfamiliar units', () => {
    expect(currencyLabel(' IRR ')).toBe('ریال');
    expect(currencyLabel('RIAL')).toBe('ریال');
    expect(currencyLabel('ریال')).toBe('ریال');
    expect(currencyLabel('USD')).toBe('USD');
    expect(currencyLabel(null)).toBe('تومان');
  });
});
