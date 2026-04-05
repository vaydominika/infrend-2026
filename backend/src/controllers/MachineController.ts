import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Machine } from "../entities/Machine";

export class MachineController {
    static async list(req: Request, res: Response) {
        const machineRepository = AppDataSource.getRepository(Machine);
        const machines = await machineRepository.find({
            where: { user: { id: (req as any).user.userId } }
        });
        res.json(machines);
    }

    static async getById(req: Request, res: Response) {
        const machineRepository = AppDataSource.getRepository(Machine);
        const machine = await machineRepository.findOne({ 
            where: { 
                id: req.params.id as string,
                user: { id: (req as any).user.userId }
            } 
        });
        if (!machine) {
            return res.status(404).json({ message: "A gép nem található" });
        }
        res.json(machine);
    }

    static async create(req: Request, res: Response) {
        const machineRepository = AppDataSource.getRepository(Machine);

        // Auto-generate 6-digit ID
        const lastMachine = await machineRepository.createQueryBuilder("machine")
            .orderBy("machine.id", "DESC")
            .getOne();

        let nextId = "000000";
        if (lastMachine) {
            const numericId = parseInt(lastMachine.id) + 1;
            nextId = numericId.toString().padStart(6, "0");
        }

        const machine = machineRepository.create({
            ...(req.body as any),
            user: { id: (req as any).user.userId },
            id: nextId
        });

        await machineRepository.save(machine);
        res.status(201).json(machine);
    }

    static async update(req: Request, res: Response) {
        const machineRepository = AppDataSource.getRepository(Machine);
        const id = req.params.id as string;
        const machine = await machineRepository.findOne({ 
            where: { 
                id,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!machine) {
            return res.status(404).json({ message: "A gép nem található" });
        }

        machineRepository.merge(machine, req.body);
        await machineRepository.save(machine);
        res.json(machine);
    }

    static async delete(req: Request, res: Response) {
        const machineRepository = AppDataSource.getRepository(Machine);
        const id = req.params.id as string;
        const machine = await machineRepository.findOne({ 
            where: { 
                id,
                user: { id: (req as any).user.userId }
            } 
        });

        if (!machine) {
            return res.status(404).json({ message: "A gép nem található" });
        }

        await machineRepository.remove(machine);
        res.json({ message: "A gép sikeresen törölve lett" });
    }
}
