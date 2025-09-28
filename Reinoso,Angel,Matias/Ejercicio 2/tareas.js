import { Router } from 'express';
import pool from './db.js';
import {
  validarTareaPost,
  validarTareaPut,
  validarTareaPatch,
  validarId,
  validarQueryCompletada,
  handleValidationErrors
} from './validaciones.js';

const router = Router();


// POST /tareas
  
router.post('/', validarTareaPost, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const nombre = req.body.nombre.trim();
  const completada = req.body.completada === true ? 1 : 0;

  try {
    const [exists] = await pool.execute('SELECT id FROM tareas WHERE LOWER(nombre) = LOWER(?)', [nombre]);
    if (exists.length) return res.status(409).json({ error: 'Ya existe una tarea con ese nombre' });

    const [result] = await pool.execute('INSERT INTO tareas (nombre, completada) VALUES (?, ?)', [nombre, completada]);
    return res.status(201).json({ id: result.insertId, nombre, completada });
  } catch (err) {
    console.error('DB ERROR POST /tareas', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});


// GET /tareas

router.get('/', validarQueryCompletada, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const { completada } = req.query;
  try {
    let sql = 'SELECT id, nombre, completada FROM tareas';
    const args = [];
    if (completada !== undefined) {
      const val = (completada === 'true' || completada === '1') ? 1 : 0;
      sql += ' WHERE completada = ?';
      args.push(val);
    }
    sql += ' ORDER BY id DESC';
    const [rows] = await pool.execute(sql, args);

    if (rows.length === 0) return res.status(404).json({ message: 'No se encontraron tareas' });
    return res.json(rows);
  } catch (err) {
    console.error('DB ERROR GET /tareas', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});


// GET /tareas/:id

router.get('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;
  const id = Number(req.params.id);

  try {
    const [rows] = await pool.execute('SELECT id, nombre, completada FROM tareas WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    return res.json(rows[0]);
  } catch (err) {
    console.error('DB ERROR GET /tareas/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});


// PUT /tareas/:id
 
router.put('/:id', [...validarId, ...validarTareaPut], async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = Number(req.params.id);
  const nombre = req.body.nombre.trim();
  const completada = req.body.completada === true ? 1 : 0;

  try {
    const [found] = await pool.execute('SELECT id FROM tareas WHERE id = ?', [id]);
    if (found.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    const [dup] = await pool.execute('SELECT id FROM tareas WHERE LOWER(nombre) = LOWER(?) AND id != ?', [nombre, id]);
    if (dup.length) return res.status(409).json({ error: 'Ya existe una tarea con ese nombre' });

    await pool.execute('UPDATE tareas SET nombre = ?, completada = ? WHERE id = ?', [nombre, completada, id]);
    const [rows] = await pool.execute('SELECT id, nombre, completada FROM tareas WHERE id = ?', [id]);
    return res.json(rows[0]);
  } catch (err) {
    console.error('DB ERROR PUT /tareas/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// PATCH /tareas/:id

router.patch('/:id', [...validarId, ...validarTareaPatch], async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = Number(req.params.id);
  try {
    const [found] = await pool.execute('SELECT * FROM tareas WHERE id = ?', [id]);
    if (found.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    const updates = [];
    const args = [];

    if (req.body.nombre !== undefined) {
      const nombre = req.body.nombre.trim();
      const [dup] = await pool.execute('SELECT id FROM tareas WHERE LOWER(nombre) = LOWER(?) AND id != ?', [nombre, id]);
      if (dup.length) return res.status(409).json({ error: 'Ya existe una tarea con ese nombre' });
      updates.push('nombre = ?'); args.push(nombre);
    }

    if (req.body.completada !== undefined) {
      updates.push('completada = ?'); args.push(req.body.completada ? 1 : 0);
    }

    if (updates.length === 0) return res.status(400).json({ error: 'Nada para actualizar' });

    args.push(id);
    const sql = `UPDATE tareas SET ${updates.join(', ')} WHERE id = ?`;
    await pool.execute(sql, args);
    const [rows] = await pool.execute('SELECT id, nombre, completada FROM tareas WHERE id = ?', [id]);
    return res.json(rows[0]);
  } catch (err) {
    console.error('DB ERROR PATCH /tareas/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});


 // DELETE /tareas/:id

router.delete('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;
  const id = Number(req.params.id);

  try {
    const [result] = await pool.execute('DELETE FROM tareas WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    return res.status(200).json({ message: `Tarea con el ID: ${id} eliminada correctamente` });
  } catch (err) {
    console.error('DB ERROR DELETE /tareas/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

export default router;
