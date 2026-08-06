export class Money {
  private constructor(
    private readonly amount: number,
    private readonly currency: string,
  ) {}

  public static create(amount: number, currency: string = 'USD'): Money {
    if (amount < 0) {
      throw new Error('Amount cannot be negative');
    }

    const validCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'BDT'];
    if (!validCurrencies.includes(currency)) {
      throw new Error('Invalid currency');
    }

    const roundedAmount = Math.round(amount * 100) / 100; // Round to 2 decimal places
    return new Money(roundedAmount, currency.toLocaleUpperCase());
  }

  public getAmount(): number {
    return this.amount;
  }

  public getCurrency(): string {
    return this.currency;
  }
}
