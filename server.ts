import 'dotenv/config';
import { createApiApp } from './server/app.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  const app = await createApiApp({ includeFrontend: true });
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RJ19 Bakes server listening on http://localhost:${PORT}`);
  });
}

void startServer();
