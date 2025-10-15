import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type Workspace, type CreateWorkspaceRequest } from '../../types';

export const useWorkspaces = () => {
  return useQuery<Workspace[]>({
    queryKey: ['workspaces'],
    queryFn: async () => {
      const response = await apiService.get<{ workspaces: Workspace[] }>('/workspaces');
      return response.data.workspaces;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation<Workspace, Error, CreateWorkspaceRequest>({
    mutationFn: async (workspaceData) => {
      const response = await apiService.post<{ workspace: Workspace }>('/workspaces', workspaceData);
      return response.data.workspace;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
};

export const useInviteToWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { workspaceId: string; email: string }>({
    mutationFn: async ({ workspaceId, email }) => {
      await apiService.post(`/workspaces/${workspaceId}/invite`, { email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { workspaceId: string; memberId: string }>({
    mutationFn: async ({ workspaceId, memberId }) => {
      await apiService.delete(`/workspaces/${workspaceId}/members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
};

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { workspaceId: string; memberId: string; role: 'ADMIN' | 'MEMBER' }>({
    mutationFn: async ({ workspaceId, memberId, role }) => {
      await apiService.patch(`/workspaces/${workspaceId}/members/${memberId}`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
};
