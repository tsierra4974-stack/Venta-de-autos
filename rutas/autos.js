const express = require('express');
const router = express.Router();

// Copia de los datos iniciales: se guardan en memoria mientras el servidor está activo.
const autos = require('../datos/autos').map((a) => ({ ...a }));
let siguienteId = Math.max(...autos.map((a) => a.id)) + 1;

const TIPOS = ['Sedán', 'Hatchback', 'SUV', 'Camioneta', 'Deportivo'];
const COMBUSTIBLES = ['Gasolina', 'Diésel', 'Híbrido', 'Eléctrico'];

function limpiar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

// Valida el cuerpo de la petición y devuelve los errores y los datos limpios.
function validar(cuerpo) {
  const errores = [];
  const marca = limpiar(cuerpo.marca);
  const modelo = limpiar(cuerpo.modelo);
  const origen = limpiar(cuerpo.origen);
  const texto = limpiar(cuerpo.texto);
  const { tipo, combustible } = cuerpo;

  if (!marca) {
    errores.push('La marca es obligatoria.');
  } else if (marca.length > 40) {
    errores.push('La marca no puede superar los 40 caracteres.');
  }
  if (!modelo) {
    errores.push('El modelo es obligatorio.');
  } else if (modelo.length > 40) {
    errores.push('El modelo no puede superar los 40 caracteres.');
  }
  if (!TIPOS.includes(tipo)) {
    errores.push('El tipo debe ser uno de: ' + TIPOS.join(', ') + '.');
  }
  if (!COMBUSTIBLES.includes(combustible)) {
    errores.push('El combustible debe ser uno de: ' + COMBUSTIBLES.join(', ') + '.');
  }
  if (!origen) {
    errores.push('El país de la marca es obligatorio.');
  } else if (origen.length > 40) {
    errores.push('El país de la marca no puede superar los 40 caracteres.');
  }
  if (texto.length < 10 || texto.length > 200) {
    errores.push('La descripción debe tener entre 10 y 200 caracteres.');
  }
  return { errores, valor: { marca, modelo, tipo, combustible, origen, texto } };
}

// GET /api/autos -> lista todos
router.get('/', (req, res) => {
  res.json(autos);
});

// GET /api/autos/:id -> un auto
router.get('/:id', (req, res) => {
  const auto = autos.find((a) => a.id === Number(req.params.id));
  if (!auto) {
    return res.status(404).json({ error: 'El auto solicitado no existe.' });
  }
  res.json(auto);
});

// POST /api/autos -> registra un auto
router.post('/', (req, res) => {
  const { errores, valor } = validar(req.body || {});
  if (errores.length > 0) {
    return res.status(400).json({ error: 'Datos inválidos.', detalles: errores });
  }
  const nuevo = { id: siguienteId++, ...valor };
  autos.push(nuevo);
  res.status(201).json(nuevo);
});

// PUT /api/autos/:id -> actualiza un auto
router.put('/:id', (req, res) => {
  const auto = autos.find((a) => a.id === Number(req.params.id));
  if (!auto) {
    return res.status(404).json({ error: 'El auto solicitado no existe.' });
  }
  const { errores, valor } = validar(req.body || {});
  if (errores.length > 0) {
    return res.status(400).json({ error: 'Datos inválidos.', detalles: errores });
  }
  Object.assign(auto, valor);
  res.json(auto);
});

// DELETE /api/autos/:id -> elimina un auto
router.delete('/:id', (req, res) => {
  const posicion = autos.findIndex((a) => a.id === Number(req.params.id));
  if (posicion === -1) {
    return res.status(404).json({ error: 'El auto solicitado no existe.' });
  }
  autos.splice(posicion, 1);
  res.status(204).end();
});

module.exports = router;
