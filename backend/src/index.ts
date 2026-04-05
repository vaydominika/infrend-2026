import "dotenv/config";
import express from "express";
import cors from "cors";
import { AppDataSource } from "./data-source";
import { AuthController } from "./controllers/AuthController";
import { MachineController } from "./controllers/MachineController";
import { PartnerController } from "./controllers/PartnerController";
import { RentalController } from "./controllers/RentalController";
import { authMiddleware } from "./middleware/auth";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Auth Routes (Public)
app.post("/api/auth/register", AuthController.register);
app.post("/api/auth/login", AuthController.login);

// Public GET routes, Protected Write routes
app.use(authMiddleware);

// Machine Routes
app.get("/api/machines", MachineController.list);
app.get("/api/machines/:id", MachineController.getById);
app.post("/api/machines", MachineController.create);
app.put("/api/machines/:id", MachineController.update);
app.delete("/api/machines/:id", MachineController.delete);

// Partner Routes
app.get("/api/partners", PartnerController.list);
app.get("/api/partners/:id", PartnerController.getById);
app.post("/api/partners", PartnerController.create);
app.put("/api/partners/:id", PartnerController.update);
app.delete("/api/partners/:id", PartnerController.delete);
app.post("/api/partners/:id/deposit", PartnerController.addDeposit);
app.get("/api/partners/:id/transactions", PartnerController.getTransactions);

// Rental Routes
app.get("/api/rentals", RentalController.list);
app.post("/api/rentals/start", RentalController.start);
app.put("/api/rentals/:id/close", RentalController.close);
app.put("/api/rentals/:id", RentalController.update);
app.delete("/api/rentals/:id", RentalController.delete);

AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
        
        app.get("/", (req, res) => {
            res.send("Machine Rental API is running");
        });

        app.listen(port, () => {
            console.log(`Server is running on http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error("Error during Data Source initialization:", err);
    });
