'use client';

import { ItemGenerator } from './ItemGenerator';
import { OBJECTS, OBJECT_CATEGORIES } from '@/utils/objects';

export function ObjectGenerator() {
  return (
    <ItemGenerator
      toolId="objectGenerator"
      items={OBJECTS}
      categories={OBJECT_CATEGORIES}
      fileName="random_objects"
    />
  );
}
