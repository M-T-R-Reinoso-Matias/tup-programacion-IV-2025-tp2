import { body, param, validationResult } from 'express-validator';

export const validarRectangulo = [
  body('ancho').exists().withMessage('ancho requerido').isFloat({ gt: 0 }).withMessage('ancho debe ser mayor a 0'),
  body('alto').exists().withMessage('alto requerido').isFloat({ gt: 0 }).withMessage('alto debe ser mayor a 0')
];

export const validarId = [
  param('id').isInt({ min: 1 }).withMessage('id invalido')
];

export function handleValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return null;
}
