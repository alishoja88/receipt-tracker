import { ReceiptMapper } from './receipt-mapper.helper';
import { PaymentMethod, ReceiptStatus } from '../entities/receipt.entity';

describe('ReceiptMapper', () => {
  // TypeORM returns decimal columns as strings, so the mapper receives them that way
  const baseReceipt = {
    id: 'receipt-id',
    storeName: 'Test Store',
    receiptDate: new Date(2024, 0, 15),
    category: 'GROCERY',
    paymentMethod: PaymentMethod.CARD,
    subtotal: '90.00',
    tax: '10.00',
    total: '100.00',
    status: ReceiptStatus.COMPLETED,
    needsReview: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('toResponseDto', () => {
    it('should parse decimal strings into numbers', () => {
      const dto = ReceiptMapper.toResponseDto(baseReceipt);

      expect(dto.subtotal).toBe(90);
      expect(dto.tax).toBe(10);
      expect(dto.total).toBe(100);
      expect(dto.receiptDate).toBe('2024-01-15');
    });

    it.each([
      ['strings', '0.00'],
      ['numbers', 0],
    ])('should return 0, not null, for a zero subtotal and tax given as %s', (_, zero) => {
      const dto = ReceiptMapper.toResponseDto({ ...baseReceipt, subtotal: zero, tax: zero });

      expect(dto.subtotal).toBe(0);
      expect(dto.tax).toBe(0);
    });

    it.each([
      ['null', null],
      ['undefined', undefined],
    ])('should return null when subtotal and tax are %s', (_, missing) => {
      const dto = ReceiptMapper.toResponseDto({ ...baseReceipt, subtotal: missing, tax: missing });

      expect(dto.subtotal).toBeNull();
      expect(dto.tax).toBeNull();
    });
  });
});
