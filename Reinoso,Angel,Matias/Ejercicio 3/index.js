import express from 'express';
import alumnosRoutes from './alumnos.js';
import materiasRoutes from './materias.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// rutas
app.use('/alumnos', alumnosRoutes);
app.use('/materias', materiasRoutes);

app.listen(PORT, () => console.log(`API alumnos funcionando en puerto: ${PORT}`));

