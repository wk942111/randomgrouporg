'use client';

import { ItemGenerator } from './ItemGenerator';
import { ANIMALS, ANIMAL_CATEGORIES } from '@/utils/animals';

export function AnimalGenerator() {
  return (
    <ItemGenerator
      toolId="animalGenerator"
      items={ANIMALS}
      categories={ANIMAL_CATEGORIES}
      fileName="random_animals"
    />
  );
}
