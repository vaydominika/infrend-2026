import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { Partner } from "./Partner";
import { Machine } from "./Machine";
import { User } from "./User";

export enum RentalStatus {
    AKTIV = "AKTIV",
    LEZART = "LEZART",
    ACTIVE = "ACTIVE",
    CLOSED = "CLOSED"
}

@Entity()
export class Rental {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User)
    user!: User;

    @ManyToOne(() => Partner, (partner) => partner.rentals)
    partner!: Partner;

    @ManyToOne(() => Machine)
    machine!: Machine;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    startDate!: Date;

    @Column({ type: "timestamp", nullable: true })
    endDate?: Date;

    @Column({
        type: "enum",
        enum: RentalStatus,
        default: RentalStatus.ACTIVE
    })
    status!: RentalStatus;

    @Column({ type: "boolean", nullable: true })
    isIntact?: boolean;
}
