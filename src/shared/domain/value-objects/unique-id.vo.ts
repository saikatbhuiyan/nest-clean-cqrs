import { randomUUID } from 'crypto';

export class UniqueId {
  private readonly _value: string;

  constructor(value?: string) {
    this._value = value ?? randomUUID();
  }

  public getValue(): string {
    return this._value;
  }

  public equals(id: UniqueId): boolean {
    return this._value === id.getValue();
  }

  public toString(): string {
    return this._value;
  }
}
