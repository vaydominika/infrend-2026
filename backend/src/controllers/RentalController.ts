import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Rental, RentalStatus } from "../entities/Rental";
import { Partner } from "../entities/Partner";
import { Machine } from "../entities/Machine";
import { Transaction, TransactionType } from "../entities/Transaction";

export class RentalController {
    static async list(req: Request, res: Response) {
        const rentalRepository = AppDataSource.getRepository(Rental);
        const rentals = await rentalRepository.find({ 
            where: { user: { id: (req as any).user.userId } },
            relations: ["partner", "machine"] 
        });
        res.json(rentals);
    }

    static async start(req: Request, res: Response) {
        const { partnerId, machineId, startDate, endDate } = req.body;
        const partnerRepo = AppDataSource.getRepository(Partner);
        const machineRepo = AppDataSource.getRepository(Machine);
        const rentalRepo = AppDataSource.getRepository(Rental);
        const transactionRepo = AppDataSource.getRepository(Transaction);

        const partner = await partnerRepo.findOne({ 
            where: { 
                id: partnerId,
                user: { id: (req as any).user.userId }
            } 
        });
        const machine = await machineRepo.findOne({ 
            where: { 
                id: machineId,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!partner || !machine) {
            return res.status(404).json({ message: "Partner vagy Gép nem található, vagy nem önhöz tartozik" });
        }

        if (partner.balance < -50000) {
            return res.status(400).json({ message: "A partnernek nagyobb tartozása van mint (50,000 Ft)" });
        }

        const rental = rentalRepo.create({
            partner: partner as any,
            machine: machine as any,
            user: { id: (req as any).user.userId } as any,
            status: RentalStatus.ACTIVE,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined
        });
        await rentalRepo.save(rental);

        partner.balance = parseFloat(partner.balance.toString()) - parseFloat(machine.securityDeposit.toString());
        await partnerRepo.save(partner);

        const transaction = transactionRepo.create({
            partner,
            amount: -machine.securityDeposit,
            type: TransactionType.SECURITY_DEPOSIT_FEE,
            description: `Biztonsági letét a gépért: ${machine.name} (${machine.id})`
        });
        await transactionRepo.save(transaction);

        res.status(201).json(rental);
    }

    static async close(req: Request, res: Response) {
        const { isIntact, usePlannedEndDate } = req.body;
        const rentalId = parseInt(req.params.id as string);
        const rentalRepo = AppDataSource.getRepository(Rental);
        const partnerRepo = AppDataSource.getRepository(Partner);
        const transactionRepo = AppDataSource.getRepository(Transaction);

        const rental = await rentalRepo.findOne({
            where: { 
                id: rentalId,
                user: { id: (req as any).user.userId }
            },
            relations: ["partner", "machine"]
        });

        if (!rental || rental.status === RentalStatus.CLOSED) {
            return res.status(400).json({ message: "Bérlés nem található vagy már lezárt" });
        }

        const endDate = (usePlannedEndDate && rental.endDate) ? new Date(rental.endDate) : new Date();
        const startDate = new Date(rental.startDate);
        
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; 

        const totalRentalFee = diffDays * parseFloat(rental.machine.dailyFee.toString());

        rental.endDate = endDate;
        rental.status = RentalStatus.CLOSED;
        rental.isIntact = isIntact;
        await rentalRepo.save(rental);

        const partner = rental.partner;
        partner.balance = parseFloat(partner.balance.toString()) - totalRentalFee;

        const rentalTransaction = transactionRepo.create({
            partner: partner as any,
            amount: -totalRentalFee,
            type: TransactionType.RENTAL_FEE,
            description: `Bérleti díj ${diffDays} napra (${rental.machine.name})`
        });
        await transactionRepo.save(rentalTransaction);

        if (isIntact) {
            partner.balance = parseFloat(partner.balance.toString()) + parseFloat(rental.machine.securityDeposit.toString());
            const refundTransaction = transactionRepo.create({
                partner: partner as any,
                amount: rental.machine.securityDeposit,
                type: TransactionType.SECURITY_DEPOSIT_REFUND,
                description: `Biztonsági letét visszafizetése a gépért: ${rental.machine.name}`
            });
            await transactionRepo.save(refundTransaction);
        }

        await partnerRepo.save(partner);
        res.json({ message: "Bérlés sikeresen lezárva", rental, totalRentalFee });
    }

    static async update(req: Request, res: Response) {
        const rentalRepository = AppDataSource.getRepository(Rental);
        const id = parseInt(req.params.id as string);
        const rental = await rentalRepository.findOne({ 
            where: { 
                id,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!rental) {
            return res.status(404).json({ message: "Bérlés nem található" });
        }

        rentalRepository.merge(rental, req.body);
        await rentalRepository.save(rental);
        res.json(rental);
    }

    static async delete(req: Request, res: Response) {
        const rentalRepository = AppDataSource.getRepository(Rental);
        const id = parseInt(req.params.id as string);
        const rental = await rentalRepository.findOne({ 
            where: { 
                id,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!rental) {
            return res.status(404).json({ message: "Bérlés nem található" });
        }

        await rentalRepository.remove(rental);
        res.json({ message: "Bérlés sikeresen törölve" });
    }
}
