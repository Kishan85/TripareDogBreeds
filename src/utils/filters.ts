import type {
  Breed,
  BreedFilters,
  CoatLengthFilter,
  Group,
} from '../types/breed';
import {getSizeBand} from './sizeBands';

function matchesCoat(breed: Breed, coats: CoatLengthFilter[]): boolean {
  if (coats.length === 0) {
    return true;
  }
  const length = (breed.attributes.coat?.length ?? '').toLowerCase();
  const type = (breed.attributes.coat?.type ?? '').toLowerCase();

  return coats.some(filter => {
    if (filter === 'wire') {
      return type.includes('wire') || length.includes('wire');
    }
    return length === filter || type === filter;
  });
}

export function filterBreeds(
  breeds: Breed[],
  filters: BreedFilters,
): Breed[] {
  const query = filters.search.trim().toLowerCase();

  return breeds.filter(breed => {
    if (query.length > 0) {
      const name = breed.attributes.name.toLowerCase();
      const other = (breed.attributes.other_names ?? [])
        .join(' ')
        .toLowerCase();
      if (!name.includes(query) && !other.includes(query)) {
        return false;
      }
    }

    if (
      filters.groupIds.length > 0 &&
      (!breed.groupId || !filters.groupIds.includes(breed.groupId))
    ) {
      return false;
    }

    if (filters.sizeBands.length > 0) {
      const band = getSizeBand(breed);
      if (!filters.sizeBands.includes(band)) {
        return false;
      }
    }

    if (!matchesCoat(breed, filters.coatLengths)) {
      return false;
    }

    if (filters.hypoallergenic !== null) {
      if (breed.attributes.hypoallergenic !== filters.hypoallergenic) {
        return false;
      }
    }

    if (filters.traitKey) {
      const value = breed.attributes.traits[filters.traitKey];
      if (typeof value !== 'number' || value < filters.traitMin) {
        return false;
      }
    }

    return true;
  });
}

export type ListSection = {
  title: string;
  groupId: string | null;
  data: Breed[];
};

export function groupBreedsByGroup(
  breeds: Breed[],
  groups: Group[],
): ListSection[] {
  const groupNameById = new Map(groups.map(g => [g.id, g.name]));
  const buckets = new Map<string, Breed[]>();

  for (const breed of breeds) {
    const key = breed.groupId ?? 'unknown';
    const existing = buckets.get(key);
    if (existing) {
      existing.push(breed);
    } else {
      buckets.set(key, [breed]);
    }
  }

  const sections: ListSection[] = [];
  for (const [groupId, data] of buckets) {
    data.sort((a, b) =>
      a.attributes.name.localeCompare(b.attributes.name),
    );
    sections.push({
      groupId: groupId === 'unknown' ? null : groupId,
      title:
        groupId === 'unknown'
          ? 'Ungrouped'
          : (groupNameById.get(groupId) ?? 'Unknown Group'),
      data,
    });
  }

  sections.sort((a, b) => a.title.localeCompare(b.title));
  return sections;
}

export function countActiveFilters(filters: BreedFilters): number {
  let count = 0;
  if (filters.groupIds.length > 0) {
    count += 1;
  }
  if (filters.sizeBands.length > 0) {
    count += 1;
  }
  if (filters.coatLengths.length > 0) {
    count += 1;
  }
  if (filters.hypoallergenic !== null) {
    count += 1;
  }
  if (filters.traitKey) {
    count += 1;
  }
  return count;
}
