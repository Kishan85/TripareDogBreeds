# Decisions

**Zustand + React Query**  
Local catalog/filters in Zustand. Network/retry/reconnect in React Query. Normalized `byId` + `ids`.

**AsyncStorage**  
283 breeds fit in one JSON blob. No need for SQLite yet.  
Keys: `@tripare/breeds_v1`, `@tripare/groups_v1`, `@tripare/last_synced_at_v1`

**Paging**  
Fetch pages one after another with backoff (48/page).

**List**  
Heavy rows (traits + images). SectionList windowing, memo rows, thumb only, debounced search.

**Offline**  
Hydrate cache first → background sync → persist on success.

**UI**  
Kept simple on purpose. Functional > pretty.
