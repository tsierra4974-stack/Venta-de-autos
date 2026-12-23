# AutoCatálogo: proyecto final de Desarrollo Basado en Plataformas

Ampliación del proyecto de medio ciclo (**AutoCatálogo**) con un **back-end en Node.js y Express** que expone una **API REST**. El catálogo de autos, que antes estaba fijo en `js/datos.js`, ahora lo administra el servidor: la página consulta la API con `fetch` y permite **listar, agregar, editar y eliminar autos**. Se conservan la búsqueda, los filtros, los favoritos (guardados en el navegador) y el formulario de contacto del medio ciclo.

**Universidad Técnica de Manabí · Facultad de Ciencias Informáticas · Sistemas de Información**
Docente: Ing. Tatiana Zambrano, Ph.D · Periodo: septiembre 2026 – enero 2027

## Integrantes

| Apellidos y nombres | Usuario de GitHub |
| --- | --- |
| Manrique Pinargote Ángel Giusseppe | angelmanrique059-oss |
| Moreira Loor Erick Johan | emoreira1927-hue |
| Sierra García Tito José | tsierra4974-stack |

## Requisitos

- [Node.js](https://nodejs.org/) (versión LTS)
- Un navegador actualizado (Chrome o Edge)

## Cómo ejecutar el proyecto

```bash
npm install
node server.js
```

Después abra <http://localhost:3000> en el navegador. Para detener el servidor, pulse `Ctrl + C` en la terminal.

> En Windows, si PowerShell bloquea `npm` por la política de ejecución de scripts, use `npm.cmd install` o cambie la terminal de VS Code a Command Prompt.

> Las páginas deben abrirse desde `http://localhost:3000`; si se abre el archivo HTML directamente, la página no podrá comunicarse con la API.

## Estructura del proyecto

```
.
├── server.js            # Servidor Express: configuración, API y archivos estáticos
├── rutas/
│   └── autos.js         # Rutas de la API REST y validación
├── datos/
│   └── autos.js         # Datos iniciales del catálogo
├── public/              # Front-end entregado por Express
│   ├── index.html       # Catálogo, filtros, favoritos y formulario de autos
│   ├── nosotros.html
│   ├── contacto.html
│   ├── css/styles.css
│   └── js/
│       ├── api.js       # Función solicitar() para consumir la API con fetch
│       ├── catalogo.js  # Catálogo y CRUD de autos
│       ├── contacto.js  # Validación del formulario de contacto
│       └── main.js      # Menú móvil y favoritos (localStorage)
├── package.json
├── .gitignore           # Excluye node_modules/
└── README.md
```

## API REST

Recurso: **autos** del catálogo. Los datos se intercambian en formato JSON y se guardan **en memoria**: al detener el servidor se restablecen los 12 autos iniciales.

Ejemplo de recurso:

```json
{
  "id": 1,
  "marca": "Toyota",
  "modelo": "Corolla",
  "tipo": "Sedán",
  "combustible": "Gasolina",
  "origen": "Japón",
  "texto": "Sedán compacto muy popular por su economía y su fiabilidad."
}
```

| Método | Ruta | Descripción | Respuesta exitosa | Errores |
| --- | --- | --- | --- | --- |
| GET | `/api/autos` | Lista todos los autos | 200 y arreglo JSON | — |
| GET | `/api/autos/:id` | Obtiene un auto | 200 y objeto JSON | 404 si no existe |
| POST | `/api/autos` | Registra un auto | 201 y objeto creado | 400 si faltan datos o son inválidos |
| PUT | `/api/autos/:id` | Actualiza un auto | 200 y objeto actualizado | 404 si no existe; 400 si los datos son inválidos |
| DELETE | `/api/autos/:id` | Elimina un auto | 204 sin contenido | 404 si no existe |

Reglas de validación (en el servidor):

- `marca`, `modelo` y `origen`: texto obligatorio, hasta 40 caracteres.
- `tipo`: Sedán, Hatchback, SUV, Camioneta o Deportivo.
- `combustible`: Gasolina, Diésel, Híbrido o Eléctrico.
- `texto` (descripción): entre 10 y 200 caracteres.

Los errores se devuelven en JSON, por ejemplo:

```json
{ "error": "Datos inválidos.", "detalles": ["La marca es obligatoria."] }
```

## Prueba rápida con Thunder Client o curl

```bash
curl http://localhost:3000/api/autos
curl -X POST http://localhost:3000/api/autos \
  -H "Content-Type: application/json" \
  -d '{"marca":"Nissan","modelo":"Sentra","tipo":"Sedán","combustible":"Gasolina","origen":"Japón","texto":"Sedán familiar con buen espacio."}'
```

## Tecnologías

HTML5, CSS3, JavaScript (`fetch`, `async/await`), Node.js y Express.
