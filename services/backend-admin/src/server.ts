import 'dotenv/config';
import { createApp } from './app';
import { inicializarBaseDeDatos } from './infrastructure/db/pool';

const PORT = Number(process.env.PORT) || 3001;

async function iniciar() {
  if (process.env.USE_POSTGRES === 'true') {
    await inicializarBaseDeDatos();
    console.log('Esquema PostgreSQL verificado correctamente.');
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`backend-admin escuchando en http://localhost:${PORT}`);
  });
}

iniciar().catch((err) => {
  console.error('Error al iniciar backend-admin:', err);
  process.exit(1);
});