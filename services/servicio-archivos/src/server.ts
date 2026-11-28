import 'dotenv/config';
import { createApp } from './app';

const PORT = Number(process.env.PORT) || 3002;
const app = createApp();

app.listen(PORT, () => {
  console.log(`servicio-archivos escuchando en http://localhost:${PORT}`);
});