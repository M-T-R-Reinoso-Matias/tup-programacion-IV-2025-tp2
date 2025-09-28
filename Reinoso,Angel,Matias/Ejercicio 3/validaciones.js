import { body, param, validationResult } from 'express-validator';

export const validarAlumno = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio')
    .isString().withMessage('El nombre debe ser texto'),
  body('materia_id')
    .isInt({ min: 1 }).withMessage('materia_id debe ser un entero válido'),
  body('nota1').isFloat({ min: 0, max: 10 }).withMessage('nota1 debe estar entre 0 y 10'),
  body('nota2').isFloat({ min: 0, max: 10 }).withMessage('nota2 debe estar entre 0 y 10'),
  body('nota3').isFloat({ min: 0, max: 10 }).withMessage('nota3 debe estar entre 0 y 10'),
];

export const validarMateria = [
  body('nombre')
    .notEmpty().withMessage('El nombre de la materia es obligatorio')
    .isString().withMessage('Debe ser texto'),
];

export const validarId = [
  param('id').isInt({ min: 1 }).withMessage('ID inválido'),
];

export function handleValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return true;
  }
  return false;
}
