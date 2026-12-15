import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Usuario } from '../entities/usuario.entity';

/** Crea un administrador inicial si todavía no existe. Ejecutar sólo en entorno controlado. */
async function createAdmin() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'licoreria_200_copas',
    entities: [Usuario],
  });
  await dataSource.initialize();
  try {
    const repo = dataSource.getRepository(Usuario);
    const correo = process.env.ADMIN_EMAIL || 'admin@200copas.com';
    const existente = await repo.findOne({ where: { correo } });
    if (existente) {
      console.log('El usuario administrador ya existe. No se modificó.');
      return;
    }
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 12) {
      throw new Error('Define ADMIN_PASSWORD con al menos 12 caracteres en el entorno.');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await repo.save(repo.create({ nombre: 'Administrador', apellido: 'General', correo, passwordHash, activo: true }));
    console.log(`Administrador creado: ${correo}`);
  } finally {
    await dataSource.destroy();
  }
}
void createAdmin().catch((error) => { console.error(error); process.exitCode = 1; });
