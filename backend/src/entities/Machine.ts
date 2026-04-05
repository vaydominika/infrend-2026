import { Entity, PrimaryColumn, Column, ManyToOne } from "typeorm";
import { User } from "./User";

@Entity()
export class Machine {
    @ManyToOne(() => User)
    user!: User;

    @PrimaryColumn({ length: 6 })
    id!: string; // 6-digit code (000000-999999)

    @Column()
    brand!: string;

    @Column()
    name!: string;

    @Column()
    type!: string;

    @Column("float")
    powerWatts!: number;

    @Column("float")
    weightKg!: number;

    @Column("decimal", { precision: 12, scale: 2 })
    securityDeposit!: number;

    @Column("decimal", { precision: 12, scale: 2 })
    dailyFee!: number;
}
