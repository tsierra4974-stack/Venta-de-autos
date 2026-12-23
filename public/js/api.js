'use strict';

// Dirección de la API REST de autos (la sirve el mismo servidor que la página)
const API_AUTOS = '/api/autos';

// Envía la petición con fetch y convierte los fallos en mensajes legibles para el usuario
async function solicitar(url, opciones) {
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. Verifique que esté en ejecución.');
  }
  if (respuesta.status === 204) {
    return null; // DELETE correcto: la respuesta no tiene cuerpo
  }
  const datos = await respuesta.json().catch(function () { return null; });
  if (!respuesta.ok) {
    const detalles = datos && datos.detalles ? ' ' + datos.detalles.join(' ') : '';
    throw new Error(((datos && datos.error) || 'Error ' + respuesta.status + '.') + detalles);
  }
  return datos;
}
