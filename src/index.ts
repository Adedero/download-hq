import http from 'node:http';
import express from 'express';
import env from '#src/lib/env';
import compression from 'compression';
import path from 'node:path';
import sirv from 'sirv';
import logger from '#src/lib/logger/index';
import errorHandler from '#src/middleware/error-handler';
import createRouter from './router/index';

const PORT = env.get('PORT', '4321').transform(Number);
const app = express();
const server = http.createServer(app);
const isProduction = env.get('NODE_ENV').value === 'production';
const CLIENT_ROOT = isProduction ? 'build/client' : 'src/app';

async function main() {
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    logger.info(`${req.method} - ${req.path}`);
    next();
  });

  if (isProduction) {
    app.use(compression());

    app.use('/', sirv(path.resolve(CLIENT_ROOT), { single: true }));
  } else {
    app.use(express.static('public'));
  }

  app.use('/api', createRouter());

  app.get('/api/{*all}', (req, res) => {
    res.status(404).json({ success: false, message: 'not found' });
  });

  if (isProduction) {
    app.use('/{*all}', (req, res) => {
      const absolutePath = path.resolve(
        process.cwd(),
        CLIENT_ROOT,
        'index.html'
      );
      res.sendFile(absolutePath);
    });
  } else {
    const { createServer } = await import('vite');

    const viteServer = await createServer({
      configFile: path.resolve('vite.config.mts'),
      server: { middlewareMode: true },
      root: path.resolve('src/app/')
    });

    await viteServer.restart(true);
    app.use(viteServer.middlewares);
  }

  app.use(errorHandler);

  server.listen(PORT, () => {
    if (isProduction) {
      logger.info(`Server running on port ${PORT}`);
    } else {
      logger.info(`Server running on http://localhost:${PORT}`);
    }
  });

  server.on('error', (error) => {
    logger.error('Server error', error);
    process.exit(1);
  });

  process.on('SIGINT', () => {
    server.close(() => {
      logger.info('Server closed.');
      process.exit(0);
    });
  });
}

main();
