import { CreateCategoryDto } from './create-category.dto';

/** PUT = pełna aktualizacja, więc te same pola co przy tworzeniu. */
export class UpdateCategoryDto extends CreateCategoryDto {}
