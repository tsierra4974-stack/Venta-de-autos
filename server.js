const express = require('express');
const path = require('path');
const rutasAutos = require('./rutas/autos');

const app = express();
const PORT = process.env.PORT || 3000;

// Permite leer el cuerpo JSON de las peticiones (req.body).
app.use(express.json());

// Entrega el front-end desde la carpeta public.
app.use(express.static(path.join(__dirname, 'public')));

// API REST del recurso "autos".
app.use('/api/autos', rutasAutos);

// Cualquier otra ruta /api responde 404 en JSON.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Ruta de la API no encontrada.' });
});

// Manejo de errores: JSON mal formado (400) y errores inesperados (500).
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
