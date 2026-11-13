import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toUserMessage } from '@/errors';
import { storefrontService } from '@/services/storefront';
import type { ProjectInput } from '@/types/storefront';

const ROOT = ['storefront'] as const;
const STALE_MS = 2 * 60 * 1000;

export function useStore(sellerId: string | undefined) {
  const query = useQuery({
    queryKey: [...ROOT, 'store', sellerId],
    queryFn: () => storefrontService.getStore(sellerId ?? ''),
    enabled: Boolean(sellerId),
    staleTime: STALE_MS,
  });
  return {
    store: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useProjects(sellerId: string | undefined) {
  const query = useQuery({
    queryKey: [...ROOT, 'projects', sellerId],
    queryFn: () => storefrontService.listProjects(sellerId ?? ''),
    enabled: Boolean(sellerId),
    staleTime: STALE_MS,
  });
  return {
    projects: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useProject(projectId: string | undefined) {
  const query = useQuery({
    queryKey: [...ROOT, 'project', projectId],
    queryFn: () => storefrontService.getProject(projectId ?? ''),
    enabled: Boolean(projectId),
    staleTime: STALE_MS,
  });
  return {
    project: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useSaveProject(projectId: string | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) =>
      projectId
        ? storefrontService.updateProject(projectId, input)
        : storefrontService.addProject(input),
    onSuccess: () => client.invalidateQueries({ queryKey: ROOT }),
  });
}

export function useDeleteProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => storefrontService.deleteProject(projectId),
    onSuccess: () => client.invalidateQueries({ queryKey: ROOT }),
  });
}
