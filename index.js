const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
require("dotenv").config();

const RSVP = require("./models/RSVP");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Swagger configuration
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "RSVP API",
            version: "1.0.0",
            description: "API para gerir RSVPs do casamento",
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
            },
        ],
    },
    apis: [], // Pode adicionar caminhos de ficheiros aqui para usar JSDoc
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://admin:admin123@localhost:27017/wedding_db?authSource=admin";
mongoose
    .connect(MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("Error connecting to MongoDB:", err));

// Routes
app.post("/api/rsvp", async (req, res) => {
    try {
        const { firstName, lastName, phone, attending } = req.body;

        if (!firstName || !lastName || !phone || !attending) {
            return res.status(400).json({ error: "Todos os campos obrigatórios devem ser preenchidos." });
        }

        const newRSVP = new RSVP({
            firstName,
            lastName,
            phone,
            attending,
        });

        await newRSVP.save();
        console.log("New RSVP saved:", newRSVP);
        res.status(201).json({ message: "RSVP registado com sucesso!" });
    } catch (error) {
        console.error("Error saving RSVP:", error);
        res.status(500).json({ error: "Erro ao registar RSVP." });
    }
});

app.get("/api/rsvp", async (req, res) => {
    try {
        const rsvps = await RSVP.find().sort({ submittedAt: -1 });
        res.json(rsvps);
    } catch (error) {
        res.status(500).json({ error: "Erro ao procurar RSVPs." });
    }
});

app.get("/health", (req, res) => {
    res.send("API is healthy");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
