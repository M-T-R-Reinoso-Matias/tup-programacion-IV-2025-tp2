import { Router } from 'express';
import pool from './db.js';
import { validarMateria, validarId, handleValidationErrors } from './validaciones.js';

const router = Router();

// GET /materias 
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM materias');
    if (rows.length === 0) {
      return res.status(404).json({ message: 'No hay materias cargadas' });
    }
    res.json(rows);
  } catch (err) {
    console.error('DB ERROR GET /materias', err);
    res.status(500).json({ error: 'Error al obtener materias' });
  }
});

// POST /materias 
router.post('/', validarMateria, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const { nombre } = req.body;

  try {
    const [dup] = await pool.execute('SELECT * FROM materias WHERE nombre = ?', [nombre]);
    if (dup.length > 0) {
      return res.status(400).json({ error: 'La materia ya existe' });
    }

    const [result] = await pool.execute('INSERT INTO materias (nombre) VALUES (?)', [nombre]);

    res.status(201).json({
      id: result.insertId,
      nombre
    });
  } catch (err) {
    console.error('DB ERROR POST /materias', err);
    res.status(500).json({ error: 'Error al insertar materia' });
  }
});

// PUT /materias/:id
router.put('/:id', [...validarId, ...validarMateria], async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const { id } = req.params;
  const { nombre } = req.body;

  try {
    const [dup] = await pool.execute(
      'SELECT * FROM materias WHERE nombre = ? AND id != ?',
      [nombre, id]
    );
    if (dup.length > 0) {
      return res.status(400).json({ error: 'Ya existe una materia con ese nombre' });
    }

    const [result] = await pool.execute(
      'UPDATE materias SET nombre = ? WHERE id = ?',
      [nombre, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Materia no encontrada' });
    }

    res.json({ message: `Materia con id ${id} actualizada correctamente` });
  } catch (err) {
    console.error('DB ERROR PUT /materias/:id', err);
    res.status(500).json({ error: 'Error al actualizar materia' });
  }
});

// DELETE /materias/:id
router.delete('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = req.params.id;

  try {
    // Verificar si hay alumnos asociados a la materia
    const [alumnos] = await pool.execute(
      'SELECT id FROM alumnos WHERE materia_id = ?',
      [id]
    );

    if (alumnos.length > 0) {
      return res.status(400).json({
        error: 'No se puede eliminar la materia, tiene alumnos asociados'
      });
    }

    // Borrar la materia si no hay alumnos
    const [result] = await pool.execute(
      'DELETE FROM materias WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Materia no encontrada' });
    }

    res.json({ message: `Materia con id ${id} eliminada correctamente` });
  } catch (err) {
    console.error('DB ERROR DELETE /materias/:id', err);
    res.status(500).json({ error: 'Error al eliminar materia' });
  }
});

export default router;
