import { Partner } from "./partner";
import { Machine } from "./machine";

export enum RentalStatus {
  AKTIV = "AKTIV",
  LEZART = "LEZART",
  ACTIVE = "ACTIVE",
  CLOSED = "CLOSED"
}

export interface Rental {
  id?: number;
  partner: Partner;
  machine: Machine;
  startDate: Date;
  endDate?: Date;
  status: RentalStatus;
  isIntact?: boolean;
}
