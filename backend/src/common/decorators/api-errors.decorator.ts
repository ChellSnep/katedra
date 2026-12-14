import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiExtraModels, ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

const DESCRIPTIONS: Record<number, string> = {
  400: 'Błędne dane wejściowe (walidacja)',
  401: 'Brak lub niepoprawny klucz API',
  404: 'Nie znaleziono zasobu',
  409: 'Konflikt (duplikat lub powiązane dane)',
};

/** Dokumentuje kody błędów w Swaggerze; przy 401 dodaje też kłódkę (Bearer). */
export function ApiErrors(...statuses: number[]) {
  return applyDecorators(
    ApiExtraModels(ErrorResponseDto),
    ...(statuses.includes(401) ? [ApiBearerAuth()] : []),
    ...statuses.map((status) =>
      ApiResponse({ status, description: DESCRIPTIONS[status], type: ErrorResponseDto }),
    ),
  );
}
