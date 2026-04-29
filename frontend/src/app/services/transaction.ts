import { Partner } from "./partner";

export enum TransactionType {
  DEPOSIT = "DEPOSIT",
  REGISTRATION_FEE = "REGISTRATION_FEE",
  RENTAL_FEE = "RENTAL_FEE",
  SECURITY_DEPOSIT_FEE = "SECURITY_DEPOSIT_FEE",
  SECURITY_DEPOSIT_REFUND = "SECURITY_DEPOSIT_REFUND"
}

export interface Transaction {
  id?: number;
  partner: Partner;
  amount: number;
  type: TransactionType;
  date: Date;
  description?: string;
}
