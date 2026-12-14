import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/http-exception.filter';

/** Wspólna konfiguracja aplikacji (używana w main.ts i w testach e2e). */
export function setupApp(app: INestApplication) {
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}

/** Swagger UI pod /api/docs (JSON: /api/docs-json). */
export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Katedra API')
    .setDescription(
      'REST API sklepu TableTop RPG. Odczyty (GET) są publiczne, operacje zmieniające dane ' +
        'wymagają nagłówka Authorization: Bearer <API_KEY>.',
    )
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', description: 'Wartość API_KEY z pliku .env' })
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config), {
    jsonDocumentUrl: 'api/docs-json',
  });
}
