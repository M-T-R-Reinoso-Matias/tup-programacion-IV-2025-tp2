import { Router } from 'express';
import pool from './db.js';
import { validarRectangulo, validarId, handleValidationErrors } from './validaciones.js';

const router = Router();

const calcPerimetro = (ancho, alto) => 2 * (Number(ancho) + Number(alto));
const calcSuperficie = (ancho, alto) => Number(ancho) * Number(alto);

// POST /rectangulos
router.post('/', validarRectangulo, async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const { ancho, alto } = req.body;
  const perimetro = calcPerimetro(ancho, alto);
  const superficie = calcSuperficie(ancho, alto);

  try {
    const [result] = await pool.execute(
      'INSERT INTO rectangulos (ancho, alto, perimetro, superficie) VALUES (?, ?, ?, ?)',
      [ancho, alto, perimetro, superficie]
    );
    return res.status(201).json({
      id: result.insertId,
      ancho: Number(ancho),
      alto: Number(alto),
      perimetro,
      superficie
    });
  } catch (err) {
    console.error('DB ERROR POST /rectangulos', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// GET /rectangulos
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, ancho, alto, perimetro, superficie FROM rectangulos ORDER BY id DESC');

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No se encontraron rectangulos cargados en la base de datos' });
    }

    return res.json(rows);
  } catch (err) {
    console.error('DB ERROR GET /rectangulos', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// GET /rectangulos/:id
router.get('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;
  const id = Number(req.params.id);

  try {
    const [rows] = await pool.execute('SELECT id, ancho, alto, perimetro, superficie FROM rectangulos WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: `ID ${id} no encontrado` });
    return res.json(rows[0]);
  } catch (err) {
    console.error('DB ERROR GET /rectangulos/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// PUT /rectangulos/:id
router.put('/:id', [...validarId, ...validarRectangulo], async (req, res) => {
  if (handleValidationErrors(req, res)) return;

  const id = Number(req.params.id);
  const { ancho, alto } = req.body;
  const perimetro = calcPerimetro(ancho, alto);
  const superficie = calcSuperficie(ancho, alto);

  try {
    const [result] = await pool.execute(
      'UPDATE rectangulos SET ancho = ?, alto = ?, perimetro = ?, superficie = ? WHERE id = ?',
      [ancho, alto, perimetro, superficie, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: `ID ${id} no encontrado` });

    const [rows] = await pool.execute('SELECT id, ancho, alto, perimetro, superficie FROM rectangulos WHERE id = ?', [id]);
    return res.json(rows[0]);
  } catch (err) {
    console.error('DB ERROR PUT /rectangulos/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// DELETE /rectangulos/:id
router.delete('/:id', validarId, async (req, res) => {
  if (handleValidationErrors(req, res)) return;
  const id = Number(req.params.id);

  try {
    const [result] = await pool.execute('DELETE FROM rectangulos WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: `ID ${id} no encontrado` });
    }
    return res.status(200).json({ message: `ID ${id} eliminado correctamente` });
  } catch (err) {
    console.error('DB ERROR DELETE /rectangulos/:id', err);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

export default router;
