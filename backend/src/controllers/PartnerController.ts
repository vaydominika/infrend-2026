import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Partner } from "../entities/Partner";
import { Transaction, TransactionType } from "../entities/Transaction";
import { Between } from "typeorm";

export class PartnerController {
    static async list(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const partners = await partnerRepository.find({
            where: { user: { id: (req as any).user.userId } }
        });
        res.json(partners);
    }

    static async getById(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const partner = await partnerRepository.findOne({
            where: { 
                id: parseInt(req.params.id as string),
                user: { id: (req as any).user.userId }
            }
        });
        if (!partner) {
            return res.status(404).json({ message: "Partner nem található" });
        }
        res.json(partner);
    }

    static async create(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const transactionRepository = AppDataSource.getRepository(Transaction);

        const partner = partnerRepository.create({
            ...(req.body as any),
            user: { id: (req as any).user.userId },
            balance: 15000
        });

        await partnerRepository.save(partner);

        const transaction = transactionRepository.create({
            partner: partner as any,
            amount: 15000,
            type: TransactionType.REGISTRATION_FEE,
            description: "Kezdeti regisztrációs díj"
        });

        await transactionRepository.save(transaction);
        res.status(201).json(partner);
    }

    static async update(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const partnerId = parseInt(req.params.id as string);
        const partner = await partnerRepository.findOne({ 
            where: { 
                id: partnerId,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!partner) {
            return res.status(404).json({ message: "Partner nem található" });
        }

        partnerRepository.merge(partner, req.body);
        await partnerRepository.save(partner);
        res.json(partner);
    }

    static async addDeposit(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const transactionRepository = AppDataSource.getRepository(Transaction);
        const { amount, description } = req.body;

        const partner = await partnerRepository.findOne({ 
            where: { 
                id: parseInt(req.params.id as string),
                user: { id: (req as any).user.userId }
            } 
        });
        if (!partner) {
            return res.status(404).json({ message: "Partner nem található" });
        }

        partner.balance = parseFloat(partner.balance.toString()) + parseFloat(amount);
        await partnerRepository.save(partner);

        const transaction = transactionRepository.create({
            partner: partner as any,
            amount,
            type: TransactionType.DEPOSIT,
            description
        });

        await transactionRepository.save(transaction);
        res.json(partner);
    }

    static async getTransactions(req: Request, res: Response) {
        const transactionRepository = AppDataSource.getRepository(Transaction);
        const { startDate, endDate } = req.query;
        const partnerId = parseInt(req.params.id as string);

        let where: any = { 
            partner: { 
                id: partnerId,
                user: { id: (req as any).user.userId }
            } 
        };
        if (startDate && endDate) {
            where.date = Between(new Date(startDate as string), new Date(endDate as string));
        }

        const transactions = await transactionRepository.find({
            where,
            order: { date: "DESC" }
        });

        res.json(transactions);
    }

    static async delete(req: Request, res: Response) {
        const partnerRepository = AppDataSource.getRepository(Partner);
        const id = parseInt(req.params.id as string);
        const partner = await partnerRepository.findOne({ 
            where: { 
                id,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!partner) {
            return res.status(404).json({ message: "Partner nem található" });
        }

        await partnerRepository.remove(partner);
        res.json({ message: "Partner sikeresen törölve" });
    }
}
