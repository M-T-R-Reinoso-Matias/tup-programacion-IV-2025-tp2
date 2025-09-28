import { body, param, query, validationResult } from 'express-validator';

export const validarTareaPost = [
  body('nombre').exists().withMessage('nombre requerido').isString().trim().isLength({ min: 1, max: 200 }),
  body('completada').optional().isBoolean().withMessage('completada debe ser booleano')
];

export const validarTareaPut = [
  body('nombre').exists().isString().trim().isLength({ min: 1, max: 200 }),
  body('completada').exists().isBoolean()
];

export const validarTareaPatch = [
  body('nombre').optional().isString().trim().isLength({ min: 1, max: 200 }),
  body('completada').optional().isBoolean()
];

export const validarId = [
  param('id').isInt({ min: 1 }).withMessage('id inválido')
];

export const validarQueryCompletada = [
  query('completada').optional().isIn(['true','false','1','0']).withMessage('completada debe ser true|false')
];

export function handleValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return null;
}
