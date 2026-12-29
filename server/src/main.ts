import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { config } from './config.js';
import { configureApp } from './configure-app.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
// Close database connections cleanly when the host stops the app.
app.enableShutdownHooks();
await app.listen(config.port);
