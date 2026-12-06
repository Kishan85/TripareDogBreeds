import {requestWithRetry} from './client';
import type {Breed, BreedAttributes} from '../types/breed';

const PAGE_SIZE = 48;
const EXPECTED_PAGES = 6;

type ApiBreedResource = {
  id: string;
  type: 'breed';
  attributes: BreedAttributes;
  relationships?: {
    group?: {
      data?: {
        id: string;
        type: 'group';
      } | null;
    };
  };
};

type BreedsPageResponse = {
  data: ApiBreedResource[];
  meta?: {
    pagination?: {
      current: number;
      next?: number | null;
      last?: number;
      records?: number;
    };
  };
};

type BreedDetailResponse = {
  data: ApiBreedResource;
};

function mapBreed(resource: ApiBreedResource): Breed {
  return {
    id: resource.id,
    type: 'breed',
    attributes: resource.attributes,
    groupId: resource.relationships?.group?.data?.id ?? null,
  };
}

async function fetchBreedsPage(page: number): Promise<BreedsPageResponse> {
  return requestWithRetry<BreedsPageResponse>({
    method: 'GET',
    url: '/breeds',
    params: {
      'page[number]': page,
      'page[size]': PAGE_SIZE,
    },
  });
}

// Dog API serves ~283 breeds at 48/page. Pull every page and merge.
export async function fetchAllBreeds(): Promise<Breed[]> {
  const first = await fetchBreedsPage(1);
  const lastPage = Math.min(
    first.meta?.pagination?.last ?? EXPECTED_PAGES,
    EXPECTED_PAGES + 2,
  );
  const merged = first.data.map(mapBreed);

  for (let page = 2; page <= lastPage; page += 1) {
    const response = await fetchBreedsPage(page);
    merged.push(...response.data.map(mapBreed));
  }

  return merged;
}

export async function fetchBreedById(id: string): Promise<Breed> {
  const response = await requestWithRetry<BreedDetailResponse>({
    method: 'GET',
    url: `/breeds/${id}`,
  });
  return mapBreed(response.data);
}

export {PAGE_SIZE};
