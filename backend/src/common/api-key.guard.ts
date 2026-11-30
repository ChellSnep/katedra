import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Odczyty (GET) są publiczne.
 * POST / PUT / PATCH / DELETE wymagają nagłówka: Authorization: Bearer <API_KEY>
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;

    const header: string | undefined = req.headers['authorization'];
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token || token !== this.config.get<string>('API_KEY')) {
      throw new UnauthorizedException('Missing or invalid API key');
    }
    return true;
  }
}
