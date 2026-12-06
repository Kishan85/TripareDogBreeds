import {requestWithRetry} from './client';
import type {Group} from '../types/breed';

type ApiGroupResource = {
  id: string;
  type: 'group';
  attributes: {
    name: string;
  };
};

type GroupsResponse = {
  data: ApiGroupResource[];
};

export async function fetchGroups(): Promise<Group[]> {
  const response = await requestWithRetry<GroupsResponse>({
    method: 'GET',
    url: '/groups',
  });

  return response.data.map(group => ({
    id: group.id,
    type: 'group' as const,
    name: group.attributes.name,
  }));
}
