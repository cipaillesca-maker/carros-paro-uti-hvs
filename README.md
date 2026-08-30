# Analizador de Indicaciones Medicas

Aplicacion web que permite fotografiar (o subir) una hoja de indicaciones medicas y obtiene, para cada indicacion identificada:

- Descripcion clara de que es y para que se usa.
- Efecto sobre la **autonomia/independencia** del paciente.
- Si la indicacion representa **riesgo de caidas** (y por que).
- Que **necesidades de Virginia Henderson** (de las 14) quedan afectadas o condicionadas, con el **monitoreo o solucion de enfermeria** correspondiente.

Tambien entrega un resumen general y un nivel global de riesgo de caidas considerando el conjunto de indicaciones.

> Esta herramienta es un apoyo clinico generado por IA y **no reemplaza** el juicio profesional de enfermeria/medicina, la ficha tecnica del medicamento ni la valoracion directa del paciente.

## Requisitos

- Node.js 18.17 o superior.
- Una clave de API de Anthropic (Claude) en https://console.anthropic.com/.

## Instalacion

```bash
npm install
cp .env.example .env
# Edita .env y agrega tu ANTHROPIC_API_KEY
```

## Ejecucion

```bash
npm start
```

Abre `http://localhost:3000` en el navegador (en un celular/tablet usa "Tomar foto" para acceder a la camara).

## Como funciona

1. El frontend (`public/`) permite tomar una foto con la camara del dispositivo o subir una imagen.
2. La imagen se envia a `POST /api/analyze` (`server/index.js`), que la procesa con `multer`.
3. `server/analyzer.js` envia la imagen a Claude (`claude-opus-5`) junto con un prompt clinico que incluye el listado de las 14 necesidades de Virginia Henderson (`server/hendersonNeeds.js`) y exige una salida estructurada validada contra un esquema Zod (`server/schema.js`).
4. El resultado estructurado se devuelve al frontend, que lo renderiza en tarjetas por indicacion (`public/app.js`).

## Estructura del proyecto

```
server/
  index.js           Servidor Express y endpoint /api/analyze
  analyzer.js         Prompt clinico y llamada a la API de Claude
  schema.js            Esquema Zod de la salida estructurada
  hendersonNeeds.js    Listado de las 14 necesidades de Virginia Henderson
public/
  index.html           Interfaz de captura/carga y resultados
  app.js                Logica de frontend
  styles.css            Estilos
```
