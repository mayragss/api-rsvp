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
    apis: ["./index.js"], // Caminho para este ficheiro para usar JSDoc
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://admin:admin123@host.docker.internal:27017/wedding_db?authSource=admin";
mongoose
    .connect(MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("Error connecting to MongoDB:", err));

/**
 * @swagger
 * components:
 *   schemas:
 *     RSVP:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - phone
 *         - attending
 *       properties:
 *         id:
 *           type: string
 *           description: ID gerado automaticamente pelo MongoDB
 *         firstName:
 *           type: string
 *           description: Primeiro nome do convidado
 *         lastName:
 *           type: string
 *           description: Apelido do convidado
 *         phone:
 *           type: string
 *           description: Número de telefone do convidado
 *         attending:
 *           type: string
 *           enum: [yes, no]
 *           description: Confirmação de presença
 *         submittedAt:
 *           type: string
 *           format: date-time
 *           description: Data de submissão do RSVP
 *       example:
 *         firstName: João
 *         lastName: Silva
 *         phone: "912345678"
 *         attending: yes
 */

// Routes

/**
 * @swagger
 * /api/rsvp:
 *   post:
 *     summary: Regista um novo RSVP
 *     tags: [RSVP]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RSVP'
 *     responses:
 *       201:
 *         description: RSVP registado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Campos obrigatórios em falta
 *       500:
 *         description: Erro ao registar RSVP
 */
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

/**
 * @swagger
 * /api/rsvp:
 *   get:
 *     summary: Lista todos os RSVPs
 *     tags: [RSVP]
 *     responses:
 *       200:
 *         description: Lista de RSVPs recuperada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RSVP'
 *       500:
 *         description: Erro ao procurar RSVPs
 */
app.get("/api/rsvp", async (req, res) => {
    try {
        const rsvps = await RSVP.find().sort({ submittedAt: -1 });
        res.json(rsvps);
    } catch (error) {
        res.status(500).json({ error: "Erro ao procurar RSVPs." });
    }
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Verifica o estado da API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API está saudável
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: API is healthy
 */
app.get("/health", (req, res) => {
    res.send("API is healthy");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
