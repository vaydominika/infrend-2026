import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm";
import { Transaction } from "./Transaction";
import { Rental } from "./Rental";
import { User } from "./User";

@Entity()
export class Partner {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User)
    user!: User;

    @Column()
    companyName!: string;

    @Column()
    representativeName!: string;

    @Column({ unique: true })
    taxId!: string;

    @Column({ unique: true })
    registrationNumber!: string;

    @Column()
    address!: string;

    @Column("decimal", { precision: 15, scale: 2, default: 0 })
    balance!: number;

    @OneToMany(() => Transaction, (transaction) => transaction.partner)
    transactions!: Transaction[];

    @OneToMany(() => Rental, (rental) => rental.partner)
    rentals!: Rental[];
}
