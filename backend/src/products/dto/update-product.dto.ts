import { CreateProductDto } from './create-product.dto';

/** PUT = pełna aktualizacja, więc te same pola co przy tworzeniu. */
export class UpdateProductDto extends CreateProductDto {}
