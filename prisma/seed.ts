import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // ─── Admin User ───────────────────────────────────
  const passwordHash = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@inventario.pe',
      passwordHash,
      fullName: 'Administrador del Sistema',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log(`✅ Usuario admin creado: ${admin.username}`);

  // ─── Categories ───────────────────────────────────
  const categories = [
    { name: 'Electrónica', description: 'Productos electrónicos y componentes' },
    { name: 'Ferretería', description: 'Herramientas y materiales de construcción' },
    { name: 'Oficina', description: 'Artículos de oficina y papelería' },
    { name: 'Limpieza', description: 'Productos de limpieza y mantenimiento' },
    { name: 'Alimentos', description: 'Productos alimenticios' },
    { name: 'Repuestos', description: 'Repuestos y accesorios' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log(`✅ ${categories.length} categorías creadas`);

  // ─── Units of Measure ─────────────────────────────
  const units = [
    { name: 'Unidad', abbreviation: 'UND' },
    { name: 'Kilogramo', abbreviation: 'KG' },
    { name: 'Litro', abbreviation: 'LT' },
    { name: 'Metro', abbreviation: 'MT' },
    { name: 'Caja', abbreviation: 'CJA' },
    { name: 'Paquete', abbreviation: 'PQT' },
    { name: 'Docena', abbreviation: 'DOC' },
    { name: 'Millar', abbreviation: 'MLL' },
    { name: 'Galón', abbreviation: 'GLN' },
    { name: 'Rollo', abbreviation: 'RLL' },
  ];

  for (const unit of units) {
    await prisma.unitOfMeasure.upsert({
      where: { name: unit.name },
      update: {},
      create: unit,
    });
  }
  console.log(`✅ ${units.length} unidades de medida creadas`);

  // ─── Default Warehouse ────────────────────────────
  const warehouse = await prisma.warehouse.upsert({
    where: { name: 'Almacén Principal' },
    update: {},
    create: {
      name: 'Almacén Principal',
      address: 'Lima, Perú',
      isActive: true,
    },
  });
  console.log(`✅ Almacén creado: ${warehouse.name}`);

  // ─── Invoice Series ───────────────────────────────
  const series = [
    { type: 'FACTURA' as const, series: 'F001' },
    { type: 'BOLETA' as const, series: 'B001' },
  ];

  for (const s of series) {
    await prisma.invoiceSeries.upsert({
      where: { series: s.series },
      update: {},
      create: {
        type: s.type,
        series: s.series,
        currentNumber: 0,
        isActive: true,
      },
    });
  }
  console.log(`✅ Series de comprobantes creadas: F001, B001`);

  console.log('🎉 Seed completado exitosamente');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
