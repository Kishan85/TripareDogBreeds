# Architecture

```
API -> React Query -> Zustand -> AsyncStorage
                              -> UI
```

1. App opens → load cache from AsyncStorage into Zustand
2. React Query fetches breeds (48/page) + groups, merges, saves to disk
3. Screens read Zustand only
4. Offline / sync fail → keep cache + show banner
5. Back online → refetch catalog

Folders: `api`, `storage`, `store`, `hooks`, `screens`, `components`

Nav: BreedList → BreedDetail

Images: list=`thumb`, detail=`medium`, gallery=`large`
