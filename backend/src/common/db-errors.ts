import { QueryFailedError } from 'typeorm';

export const PG_UNIQUE_VIOLATION = '23505';
export const PG_FOREIGN_KEY_VIOLATION = '23503';

export function isPgError(error: unknown, code: string): boolean {
  return error instanceof QueryFailedError && (error as any).driverError?.code === code;
}

/** Zamienia komunikat Postgresa na czytelny, np. 'sku "ABC" already exists'. */
export function uniqueViolationMessage(error: unknown, fallback: string): string {
  const detail: string | undefined = (error as any)?.driverError?.detail;
  const match = detail?.match(/Key \((.+)\)=\((.+)\) already exists/);
  return match ? `${match[1]} "${match[2]}" already exists` : fallback;
}
