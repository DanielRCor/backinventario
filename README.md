<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# Inventario Backend

API backend para un sistema de inventario, ventas, compras, facturación, despachos y almacenes.

## Descripción

Este proyecto administra el flujo completo de un sistema comercial e inventario:

- Autenticación de usuarios
- Gestión de productos
- Gestión de almacenes
- Órdenes de compra
- Ingreso de mercadería
- Facturación
- Despachos
- Kardex / movimientos de stock

---

## Tecnologías

- NestJS
- Prisma
- PostgreSQL
- JWT
- TypeScript

---

## Requisitos previos

Antes de instalar este proyecto necesitas tener:

- Node.js instalado
- PostgreSQL instalado y ejecutándose
- npm instalado

---

## Instalación

### 1. Clonar el repositorio

Descarga el proyecto o clónalo desde GitHub.

### 2. Entrar a la carpeta del backend

```bash
cd inventario-backend
3. Instalar dependencias
npm install
Configuración de la base de datos
Este backend usa PostgreSQL.
Archivo de configuración
Debes revisar el archivo:
.env
Dentro encontrarás una variable parecida a esta:
DATABASE_URL="postgresql://postgres:TU_CLAVE@localhost:5432/inventario_db?schema=public"
Qué debes cambiar
TU_CLAVE → la contraseña de tu PostgreSQL
inventario_db → nombre de tu base de datos, si usas otro
Base de datos
Crea una base de datos llamada:
inventario_db
Si prefieres otro nombre, asegúrate de actualizar DATABASE_URL.
Estructura de la base de datos
El proyecto usa Prisma como ORM y el esquema está definido en:
prisma/schema.prisma
Ahí están definidas todas las tablas, relaciones y enums del sistema.
Crear tablas en la base de datos
Una vez configurado el .env, ejecuta:
npx prisma generate
npx prisma migrate dev
Si tu entorno no tiene migraciones aún, puedes usar el archivo SQL del esquema como base para crear la base de datos manualmente.
Datos iniciales
Para cargar datos básicos iniciales como:
Usuario administrador
Categorías
Unidades de medida
Almacén principal
Series de comprobantes
ejecuta:
npm run seed
Ejecutar el backend
Modo desarrollo
npm run start:dev
Modo producción
npm run build
npm run start:prod
Endpoints principales
La API expone módulos para:
Autenticación
Productos
Categorías
Unidades de medida
Proveedores
Clientes
Almacenes
Órdenes de compra
Ingreso de mercadería
Facturación
Despachos
Dashboard
Reportes
Documentación Swagger
Una vez levantado el backend, puedes revisar la documentación en:
http://localhost:3000/api/docs
Variables de entorno
Ejemplo de archivo .env:
DATABASE_URL="postgresql://postgres:TU_CLAVE@localhost:5432/inventario_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"
PORT=3000
NODE_ENV=development
CORS_ORIGIN="http://localhost:5173"
Scripts disponibles
npm run start:dev
npm run build
npm run start:prod
npm run seed
npm run test
npm run lint
Flujo general del sistema
El usuario inicia sesión.
Registra productos y almacenes.
Crea órdenes de compra.
Registra el ingreso de mercadería.
El stock se actualiza automáticamente.
Se emiten facturas o boletas.
Se registran despachos.
Se consultan movimientos de inventario.
Notas importantes
Este proyecto usa PostgreSQL como base de datos.
El backend corre por defecto en el puerto 3000.
Si el puerto está ocupado, debes liberar el proceso anterior o cambiar el puerto en .env.
El frontend consume esta API desde otro repositorio.
