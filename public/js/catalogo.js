'use strict';

// Elementos de la página
const buscar = document.getElementById('buscar');
const filtroTipo = document.getElementById('tipo');
const filtroCombustible = document.getElementById('combustible');
const contenedorAutos = document.getElementById('autos');
const estado = document.getElementById('estado');
const mensaje = document.getElementById('mensaje-api');
const listaFav = document.getElementById('favoritos');
const favVacio = document.getElementById('fav-vacio');
const botonVaciar = document.getElementById('vaciar');
const formulario = document.getElementById('form-auto');
const tituloForm = document.getElementById('t-form');
const botonGuardar = document.getElementById('boton-guardar');
const botonCancelar = document.getElementById('boton-cancelar');

// Lista de autos: ahora viene de la API (antes estaba fija en datos.js)
let autos = [];
// id del auto que se está editando (null cuando se está agregando uno nuevo)
let editandoId = null;
// ids de los autos favoritos (se leen de localStorage)
let favoritos = Favoritos.obtener();

// Muestra un mensaje de éxito o de error al usuario
function mostrar(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo || '';
}

// Crea un botón de la tarjeta (favorito, editar o eliminar)
function crearBoton(auto, accion, texto, clase) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = clase;
  boton.dataset.id = auto.id;
  boton.dataset.accion = accion;
  boton.textContent = texto;
  boton.setAttribute('aria-label', texto + ': ' + auto.marca + ' ' + auto.modelo);
  return boton;
}

// Crea la tarjeta de un auto con createElement
function crearTarjeta(auto) {
  const esFavorito = favoritos.includes(auto.id);

  const li = document.createElement('li');
  li.className = 'tarjeta';

  const marca = document.createElement('div');
  marca.className = 'tarjeta-marca t-' + auto.tipo;
  marca.setAttribute('aria-hidden', 'true');
  marca.textContent = auto.marca;

  const cuerpo = document.createElement('div');
  cuerpo.className = 'tarjeta-cuerpo';

  const titulo = document.createElement('h3');
  titulo.textContent = auto.marca + ' ' + auto.modelo;

  const descripcion = document.createElement('p');
  descripcion.textContent = auto.texto;
  const tipo = document.createElement('p');
  tipo.textContent = 'Tipo: ' + auto.tipo;
  const comb = document.createElement('p');
  comb.textContent = 'Combustible: ' + auto.combustible;
  const origen = document.createElement('p');
  origen.textContent = 'País de la marca: ' + auto.origen;

  const acciones = document.createElement('div');
  acciones.className = 'tarjeta-acciones';
  acciones.append(
    crearBoton(auto, 'favorito', esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos',
      esFavorito ? 'boton boton-sec completo' : 'boton completo'),
    crearBoton(auto, 'editar', 'Editar', 'boton boton-sec'),
    crearBoton(auto, 'eliminar', 'Eliminar', 'boton boton-peligro')
  );

  cuerpo.append(titulo, descripcion, tipo, comb, origen, acciones);
  li.append(marca, cuerpo);
  return li;
}

// Filtra los autos según lo que escribió o eligió el usuario
function mostrarAutos() {
  const texto = buscar.value.trim().toLowerCase();
  const tipo = filtroTipo.value;
  const combustible = filtroCombustible.value;

  const resultado = autos.filter(function (auto) {
    const nombre = (auto.marca + ' ' + auto.modelo).toLowerCase();
    const coincideNombre = nombre.includes(texto);
    const coincideTipo = tipo === 'todos' || auto.tipo === tipo;
    const coincideComb = combustible === 'todos' || auto.combustible === combustible;
    return coincideNombre && coincideTipo && coincideComb;
  });

  contenedorAutos.replaceChildren(...resultado.map(crearTarjeta));

  if (autos.length === 0) {
    estado.textContent = 'No hay autos en el catálogo.';
  } else if (resultado.length === 0) {
    estado.textContent = 'No se encontraron autos con esos filtros.';
  } else {
    estado.textContent = 'Mostrando ' + resultado.length + ' de ' + autos.length + ' autos.';
  }
}

// Dibuja la lista de favoritos
function mostrarFavoritos() {
  const elegidos = autos.filter(function (auto) {
    return favoritos.includes(auto.id);
  });

  listaFav.replaceChildren(...elegidos.map(function (auto) {
    const li = document.createElement('li');
    li.append(auto.marca + ' ' + auto.modelo + ' ');
    const quitar = document.createElement('button');
    quitar.type = 'button';
    quitar.className = 'quitar';
    quitar.dataset.id = auto.id;
    quitar.textContent = 'Quitar';
    quitar.setAttribute('aria-label', 'Quitar ' + auto.marca + ' ' + auto.modelo + ' de favoritos');
    li.append(quitar);
    return li;
  }));

  favVacio.hidden = elegidos.length > 0;
  botonVaciar.hidden = elegidos.length === 0;
}

// Agrega o quita un auto de favoritos
function cambiarFavorito(id) {
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter(function (x) { return x !== id; });
  } else {
    favoritos.push(id);
  }
  Favoritos.guardar(favoritos);
  mostrarAutos();
  mostrarFavoritos();
}

// Pide la lista de autos a la API (GET /api/autos) y actualiza la página
async function cargarAutos() {
  mostrar('Cargando catálogo...', '');
  try {
    autos = await solicitar(API_AUTOS);
    // si un auto se eliminó, también se quita de los favoritos guardados
    favoritos = favoritos.filter(function (id) {
      return autos.some(function (auto) { return auto.id === id; });
    });
    Favoritos.guardar(favoritos);
    mostrar('', '');
  } catch (error) {
    autos = [];
    mostrar(error.message, 'error');
  }
  mostrarAutos();
  mostrarFavoritos();
}

// Deja el formulario listo para agregar un auto nuevo
function restablecerFormulario() {
  editandoId = null;
  formulario.reset();
  tituloForm.textContent = 'Agregar auto';
  botonGuardar.textContent = 'Agregar auto';
  botonCancelar.hidden = true;
}

// Pasa los datos de un auto al formulario para editarlo
function iniciarEdicion(auto) {
  editandoId = auto.id;
  document.getElementById('f-marca').value = auto.marca;
  document.getElementById('f-modelo').value = auto.modelo;
  document.getElementById('f-tipo').value = auto.tipo;
  document.getElementById('f-combustible').value = auto.combustible;
  document.getElementById('f-origen').value = auto.origen;
  document.getElementById('f-texto').value = auto.texto;
  tituloForm.textContent = 'Editar auto';
  botonGuardar.textContent = 'Guardar cambios';
  botonCancelar.hidden = false;
  document.getElementById('f-marca').focus();
}

// Registra (POST) o actualiza (PUT) un auto según el modo del formulario
async function guardarAuto(evento) {
  evento.preventDefault();
  const datos = {
    marca: document.getElementById('f-marca').value,
    modelo: document.getElementById('f-modelo').value,
    tipo: document.getElementById('f-tipo').value,
    combustible: document.getElementById('f-combustible').value,
    origen: document.getElementById('f-origen').value,
    texto: document.getElementById('f-texto').value
  };
  const editando = editandoId !== null;
  try {
    await solicitar(editando ? API_AUTOS + '/' + editandoId : API_AUTOS, {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    restablecerFormulario();
    await cargarAutos();
    mostrar(editando ? 'Auto actualizado correctamente.' : 'Auto agregado correctamente.', 'exito');
  } catch (error) {
    mostrar(error.message, 'error');
  }
  if (mensaje.scrollIntoView) {
    mensaje.scrollIntoView({ block: 'nearest' });
  }
}

// Elimina un auto (DELETE) después de pedir confirmación
async function eliminarAuto(auto) {
  if (!window.confirm('¿Eliminar el auto ' + auto.marca + ' ' + auto.modelo + '?')) {
    return;
  }
  try {
    await solicitar(API_AUTOS + '/' + auto.id, { method: 'DELETE' });
    if (editandoId === auto.id) {
      restablecerFormulario();
    }
    await cargarAutos();
    mostrar('Auto eliminado correctamente.', 'exito');
  } catch (error) {
    mostrar(error.message, 'error');
  }
  if (mensaje.scrollIntoView) {
    mensaje.scrollIntoView({ block: 'nearest' });
  }
}

// Eventos
buscar.addEventListener('input', mostrarAutos);
filtroTipo.addEventListener('change', mostrarAutos);
filtroCombustible.addEventListener('change', mostrarAutos);
formulario.addEventListener('submit', guardarAuto);
botonCancelar.addEventListener('click', restablecerFormulario);

// Un solo "click" en el contenedor sirve para todos los botones (delegación de eventos)
contenedorAutos.addEventListener('click', function (e) {
  const boton = e.target.closest('button[data-id]');
  if (!boton) return;
  const id = Number(boton.dataset.id);
  const auto = autos.find(function (a) { return a.id === id; });

  if (boton.dataset.accion === 'favorito') {
    cambiarFavorito(id);
    // devolvemos el foco al botón para quien usa teclado
    const nuevo = contenedorAutos.querySelector('button[data-id="' + id + '"][data-accion="favorito"]');
    if (nuevo) nuevo.focus();
  } else if (boton.dataset.accion === 'editar' && auto) {
    iniciarEdicion(auto);
  } else if (boton.dataset.accion === 'eliminar' && auto) {
    eliminarAuto(auto);
  }
});

listaFav.addEventListener('click', function (e) {
  const boton = e.target.closest('button[data-id]');
  if (boton) cambiarFavorito(Number(boton.dataset.id));
});

botonVaciar.addEventListener('click', function () {
  favoritos = [];
  Favoritos.guardar(favoritos);
  mostrarAutos();
  mostrarFavoritos();
  buscar.focus();
});

// Al cargar la página
cargarAutos();
