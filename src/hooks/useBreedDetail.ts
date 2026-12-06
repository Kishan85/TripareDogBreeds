import {useQuery} from '@tanstack/react-query';
import {fetchBreedById} from '../api/breeds';
import {useBreedStore} from '../store/breedStore';

export function useBreedDetail(breedId: string) {
  const cached = useBreedStore(state => state.breedsById[breedId]);
  const upsertBreed = useBreedStore(state => state.upsertBreed);

  const query = useQuery({
    queryKey: ['breed', breedId],
    queryFn: async () => {
      const breed = await fetchBreedById(breedId);
      upsertBreed(breed);
      return breed;
    },
    enabled: Boolean(breedId),
    initialData: cached,
    staleTime: 1000 * 60 * 10,
  });

  return {
    breed: query.data ?? cached,
    isRefreshing: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
