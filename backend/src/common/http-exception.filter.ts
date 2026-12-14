import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import { STATUS_CODES } from 'http';

/**
 * Jednolity format błędu dla całego API:
 * { statusCode, error, message }
 * Nieobsłużone wyjątki zwracają 500 bez ujawniania szczegółów.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const obj = typeof body === 'object' ? (body as Record<string, any>) : {};
      res.status(status).json({
        statusCode: status,
        error: obj.error ?? STATUS_CODES[status] ?? 'Error',
        message: obj.message ?? (typeof body === 'string' ? body : exception.message),
      });
      return;
    }

    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    res.status(500).json({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Unexpected server error',
    });
  }
}
