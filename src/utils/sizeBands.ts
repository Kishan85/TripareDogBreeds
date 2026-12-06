import type {Breed, SizeBand} from '../types/breed';

// Buckets from avg male weight (kg): <10 small, <25 medium, <40 large, else giant
export function getBreedWeightKg(breed: Breed): number {
  const {min, max} = breed.attributes.male_weight;
  return (min + max) / 2;
}

export function getSizeBand(breed: Breed): SizeBand {
  const weight = getBreedWeightKg(breed);
  if (weight < 10) {
    return 'small';
  }
  if (weight < 25) {
    return 'medium';
  }
  if (weight < 40) {
    return 'large';
  }
  return 'giant';
}

export const SIZE_BAND_LABELS: Record<SizeBand, string> = {
  small: 'Small (<10 kg)',
  medium: 'Medium (10–25 kg)',
  large: 'Large (25–40 kg)',
  giant: 'Giant (>40 kg)',
};
