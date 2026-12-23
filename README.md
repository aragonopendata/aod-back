# aod-back

Backend del portal [Aragón Open Data](https://opendata.aragon.es). Es una API REST en Node.js (Express) que:

- sirve los contenidos y servicios propios del portal;
- da acceso al catálogo de CKAN y hace de proxy de su API;
- permite administrar datasets, recursos, organizaciones y usuarios desde el portal;
- da soporte a la analítica web.

## Requisitos

- Docker con el plugin `docker compose`.
- Acceso a los servicios que integra: CKAN y su base de datos, GA OD Core, Elasticsearch y SMTP.

Sin Docker hacen falta Node.js 18 y PostgreSQL 15.

## Puesta en marcha

```bash
cp .env-template .env      # completar los valores
docker compose -f docker-compose-dev.yaml up -d --build
```

La API queda en `http://localhost:4200`. Para comprobarlo:

```bash
curl -I http://localhost:4200/aod/services/web/topics
```

| Fichero | Uso |
|---|---|
| `docker-compose-dev.yaml` | Desarrollo: la aplicación y su PostgreSQL, sin dependencias externas de Docker |
| `docker-compose.yaml` | Servidores: usa la red externa `infraestructura_opendata` y monta la configuración de Logstash |

Para actualizar un entorno: `git pull --ff-only` y `docker compose up -d --build app`.

## Configuración

Todas las variables están en [`.env-template`](.env-template), por bloques: CKAN y su proxy, GA OD Core y SPARQL, bases de datos, caché de visitas, SMTP, Elasticsearch, Google Analytics, rutas de ficheros y logs. El `.env` lleva credenciales y no se sube al repositorio.

`docker compose restart` no relee el `.env`: después de cambiarlo hay que ejecutar `docker compose up -d app`.

## Rutas principales

| Ruta | Contenido |
|---|---|
| `/aod/services/web` | Consulta pública: datasets, organizaciones, temas, etiquetas, visitas |
| `/aod/services/admin` | Administración. Requiere token |
| `/aod/services/security` | Inicio de sesión |
| `/aod/api` | Proxy de la API de CKAN. Las acciones que no se exponen se definen en `CKAN_API_PROXY_BLOCKED_PATTERNS` |

## Estructura

```
src/
├── server.js          Arranque de Express
└── server/
    ├── routes/        Endpoints: web, admin, proxy y autenticación
    ├── controllers/   Lógica de los endpoints
    ├── db/            Conexiones y consultas a PostgreSQL
    ├── middleware/    Reescritura de las URLs de CKAN en las respuestas
    ├── conf/          Configuración y constantes
    └── util/          Utilidades
```

## Pruebas

```bash
npm install && npm test
```

## Ramas

| Rama | Uso |
|---|---|
| `main` | Producción |
| `develop` | Preproducción |
| `feature/cambio-aod-schema` | Adaptación al nuevo esquema de metadatos de CKAN, pendiente de entregar. Se despliega a la vez que el cambio de `ckan-aod` |

Los cambios se anotan en [`CHANGELOG.md`](CHANGELOG.md).
