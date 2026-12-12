import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import express from 'express';
import helmet from 'helmet';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth.js';
import { siteUrl, local, proxySecret } from './config.js';
import { fromGallery, clientAddress } from './proxy-guard.js';
import { GalleryService } from './gallery.service.js';
import { GalleryController } from './gallery.controller.js';
import { NotesController } from './notes.controller.js';
import { prepareStorage } from './media.js';
import { holdIdleConnections } from './keep-alive.js';
import { startupReason } from './startup-reason.js';
import { ensureSettings } from './ensure-settings.js';
import { db } from './db.js';
@Module({ controllers: [GalleryController, NotesController], providers: [GalleryService] })
class AppModule {}
async function bootstrap() {
  await prepareStorage();
  await ensureSettings(db);
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }));
  const server = app.getHttpAdapter().getInstance();
  // Only requests passed on by the website get further. Render's health check is the one exception.
  server.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path === '/v1/health' || fromGallery(req.headers['x-amal-proxy'], proxySecret)) return next();
    res.status(404).json({ message: 'Not found.' });
  });
  server.all('/api/auth/*splat', toNodeHandler(auth));
  app.use(express.json({ limit: '100kb' }));
  const rates = new Map<string, { count: number; until: number }>();
  app.use('/v1', (req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.setHeader('Cache-Control', 'private, no-store');
    if (
      !local &&
      process.env.REVEAL_PUBLISHED !== 'true' &&
      !req.path.startsWith('/admin') &&
      !req.path.startsWith('/health')
    ) {
      res.status(404).json({ message: 'Exhibition not available.' });
      return;
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.headers.origin !== siteUrl) {
        res.status(403).json({ message: 'This action must come from the gallery.' });
        return;
      }
      const key = clientAddress(req.headers['x-amal-client-ip'], req.ip, !!proxySecret);
      const now = Date.now();
      const entry = rates.get(key);
      const rate = entry && entry.until > now ? entry : { count: 0, until: now + 60000 };
      rate.count++;
      rates.set(key, rate);
      if (rate.count > 90) {
        res.status(429).json({ message: 'Please wait a minute before trying again.' });
        return;
      }
      if (rates.size > 10000) for (const [id, value] of rates) if (value.until < now) rates.delete(id);
    }
    next();
  });
  app.enableShutdownHooks();
  holdIdleConnections(app.getHttpServer());
  await app.listen(Number(process.env.PORT || 4000), local ? '127.0.0.1' : '0.0.0.0');
}
bootstrap().catch((error: unknown) => {
  console.error('API startup failed. Check database, storage and private environment configuration.');
  console.error(`Reason: ${startupReason(error)}`);
  process.exit(1);
});
