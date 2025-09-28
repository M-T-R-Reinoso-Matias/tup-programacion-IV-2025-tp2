import dotenv from 'dotenv';
import express from 'express';
import rectangulosRouter from './rectangulos.js';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Rutas
app.use('/rectangulos', rectangulosRouter);

app.listen(PORT, () => console.log(`API rectangulos funcionando en el puerto: ${PORT}`));
