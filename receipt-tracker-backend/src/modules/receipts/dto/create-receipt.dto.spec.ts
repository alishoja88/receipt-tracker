import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateReceiptDto } from './create-receipt.dto';

/** Same options as the global ValidationPipe in main.ts */
const validateDto = (body: object) =>
  validate(plainToInstance(CreateReceiptDto, body), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

describe('CreateReceiptDto', () => {
  const valid = { storeName: 'Test Store', receiptDate: '2024-01-15', total: 100 };

  it('should accept a valid body', async () => {
    expect(await validateDto(valid)).toEqual([]);
  });

  it('should accept a subtotal and tax of 0', async () => {
    expect(await validateDto({ ...valid, subtotal: 0, tax: 0 })).toEqual([]);
  });

  it.each([
    ['storeAddress', '1 Main St'],
    ['storePhone', '555-0100'],
    ['storeCategoryName', 'Grocery'],
    ['items', [{ name: 'Item 1', total: 100 }]],
  ])('should reject the removed field %s', async (field, value) => {
    const errors = await validateDto({ ...valid, [field]: value });

    expect(errors.map(e => e.property)).toEqual([field]);
  });
});
