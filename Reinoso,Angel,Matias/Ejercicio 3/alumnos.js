import { Router } from 'express';
import pool from './db.js';
import { validarAlumno, validarId, handleValidationErrors } from './validaciones.js';

const router = Router();

// GET /alumnos 
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
      FROM alumnos a
      JOIN materias m ON a.materia_id = m.id
    `);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'No hay alumnos cargados' });
    }
    res.json(rows);
  } catch (err) {
    console.error('DB ERROR GET /alumnos', err);
    res.status(500).json({ error: 'Error en la base de datos' });
  }
});

// GET /alumnos/materia/:materia_id 
router.get('/materia/id/:materia_id', async (req, res) => {
  const materia_id = req.params.materia_id;

  try {
    // Validar que la materia exista
    const [materia] = await pool.execute(
      'SELECT id, nombre FROM materias WHERE id = ?',
      [materia_id]
    );
    if (materia.length === 0) {
      return res.status(404).json({ error: 'La materia no existe' });
    }

    // Obtener los alumnos
    const [alumnos] = await pool.execute(
      `
      SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
      FROM alumnos a
      JOIN materias m ON a.materia_id = m.id
      WHERE a.materia_id = ?
      `,
      [materia_id]
    );

    if (alumnos.length === 0) {
      return res.status(404).json({ message: 'No hay alumnos en esta materia' });
    }

    res.json(alumnos);
  } catch (err) {
    console.error('DB ERROR GET /alumnos/materia/:materia_id', err);
    res.status(500).json({ error: 'Error en la base de datos' });
  }
});

// GET /alumnos/materia/nombre/:materia_nombre 
router.get('/materia/nombre/:materia_nombre', async (req, res) => {
  const materia_nombre = req.params.materia_nombre;

  try {
    // Validar que la materia exista
    const [materia] = await pool.execute(
      'SELECT id, nombre FROM materias WHERE nombre = ?',
      [materia_nombre]
    );
    if (materia.length === 0) {
      return res.status(404).json({ error: 'La materia no existe' });
    }

    const materia_id = materia[0].id;

    // Obtener los alumnos
    const [alumnos] = await pool.execute(
      `
      SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
      FROM alumnos a
      JOIN materias m ON a.materia_id = m.id
      WHERE a.materia_id = ?
      `,
      [materia_id]
    );

    if (alumnos.length === 0) {
      return res.status(404).json({ message: 'No hay alumnos en esta materia' });
    }

    res.json(alumnos);
  } catch (err) {
    console.error('DB ERROR GET /alumnos/materia/nombre/:materia_nombre', err);
    res.status(500).json({ error: 'Error en la base de datos' });
  }
});

// POST /alumnos 
router.post('/', validarAlumno, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const { nombre, materia_id, nota1, nota2, nota3 } = req.body;

  try {
    // Validar que la materia exista
    const [materia] = await pool.execute(
      'SELECT id FROM materias WHERE id = ?',
      [materia_id]
    );
    if (materia.length === 0) {
      return res.status(400).json({ error: 'La materia especificada no existe' });
    }

    //  Validar que no haya duplicados en esa materia
    const [dup] = await pool.execute(
      'SELECT id FROM alumnos WHERE nombre = ? AND materia_id = ?',
      [nombre, materia_id]
    );
    if (dup.length > 0) {
      return res.status(400).json({ error: 'El alumno ya esta registrado en esa materia' });
    }

    // Insertar solo si paso todas las validaciones
    const [result] = await pool.execute(
      'INSERT INTO alumnos (nombre, materia_id, nota1, nota2, nota3) VALUES (?, ?, ?, ?, ?)',
      [nombre, materia_id, nota1, nota2, nota3]
    );

    res.status(201).json({
      id: result.insertId,
      nombre,
      materia_id,
      nota1,
      nota2,
      nota3
    });
  } catch (err) {
    console.error('DB ERROR POST /alumnos', err);
    res.status(500).json({ error: 'Error al insertar alumno' });
  }
});

// PUT /alumnos/:id 
router.put('/:id', [...validarId, ...validarAlumno], async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = req.params.id;
  const { nombre, materia_id, nota1, nota2, nota3 } = req.body;

  try {
    // Validar que la materia exista antes de actualizar
    const [materia] = await pool.execute(
      'SELECT id FROM materias WHERE id = ?',
      [materia_id]
    );
    if (materia.length === 0) {
      return res.status(400).json({ error: 'La materia especificada no existe' });
    }

    // validación para evitar duplicados
    const [dup] = await pool.execute(
      'SELECT id FROM alumnos WHERE nombre = ? AND materia_id = ? AND id != ?',
      [nombre, materia_id, id]
    );
    if (dup.length > 0) {
      return res.status(400).json({ error: 'Ya existe un alumno con ese nombre en esta materia' });
    }

    const [result] = await pool.execute(
      'UPDATE alumnos SET nombre = ?, materia_id = ?, nota1 = ?, nota2 = ?, nota3 = ? WHERE id = ?',
      [nombre, materia_id, nota1, nota2, nota3, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Alumno no encontrado' });
    }

    res.json({ message: `Alumno con id ${id} actualizado correctamente` });
  } catch (err) {
    console.error('DB ERROR PUT /alumnos/:id', err);
    res.status(500).json({ error: 'Error al actualizar alumno' });
  }
});

// DELETE /alumnos/:id 
router.delete('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = req.params.id;
  try {
    const [result] = await pool.execute('DELETE FROM alumnos WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Alumno no encontrado' });
    }

    res.json({ message: `Alumno con id ${id} eliminado correctamente` });
  } catch (err) {
    console.error('DB ERROR DELETE /alumnos/:id', err);
    res.status(500).json({ error: 'Error al eliminar alumno' });
  }
});

export default router;
