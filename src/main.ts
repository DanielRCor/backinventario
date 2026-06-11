import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  app.setGlobalPrefix('api');

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(new TransformInterceptor());

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Inventario API')
    .setDescription(
      'API de Gestión Comercial e Inventario — Sistema ERP para Lima, Perú',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Autenticación', 'Login, logout y perfil de usuario')
    .addTag('Productos', 'Gestión de productos')
    .addTag('Categorías', 'Gestión de categorías')
    .addTag('Proveedores', 'Gestión de proveedores')
    .addTag('Clientes', 'Gestión de clientes')
    .addTag('Almacenes', 'Gestión de almacenes')
    .addTag('Órdenes de Compra', 'Gestión de órdenes de compra')
    .addTag('Ingreso de Mercadería', 'Recepción de productos')
    .addTag('Facturación', 'Emisión de facturas y boletas')
    .addTag('Despachos', 'Gestión de despachos')
    .addTag('Inventario', 'Stock y Kardex')
    .addTag('Reportes', 'Reportes del sistema')
    .addTag('Dashboard', 'Indicadores y gráficos')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
  console.log(`📚 Swagger UI en http://localhost:${port}/api/docs`);
}

bootstrap();
