import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { Partner } from "./Partner";

export enum TransactionType {
    DEPOSIT = "DEPOSIT",
    REGISTRATION_FEE = "REGISTRATION_FEE",
    RENTAL_FEE = "RENTAL_FEE",
    SECURITY_DEPOSIT_FEE = "SECURITY_DEPOSIT_FEE",
    SECURITY_DEPOSIT_REFUND = "SECURITY_DEPOSIT_REFUND"
}

@Entity()
export class Transaction {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => Partner, (partner) => partner.transactions)
    partner!: Partner;

    @Column("decimal", { precision: 12, scale: 2 })
    amount!: number;

    @Column({
        type: "enum",
        enum: TransactionType
    })
    type!: TransactionType;

    @CreateDateColumn()
    date!: Date;

    @Column({ nullable: true })
    description?: string;
}
