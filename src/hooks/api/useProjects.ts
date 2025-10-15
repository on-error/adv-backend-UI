import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type Project, type CreateProjectRequest } from '../../types';

export const useProjects = (workspaceId: string) => {
  return useQuery<Project[]>({
    queryKey: ['projects', workspaceId],
    queryFn: async () => {
      const response = await apiService.get<{ projects: Project[] }>(`/projects/workspace/${workspaceId}`);
      return response.data.projects;
    },
    enabled: !!workspaceId,
    staleTime: 30 * 1000, // 5 minutes
  });
};

export const useProject = (projectId: string) => {
  return useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const response = await apiService.get<{ project: Project }>(`/projects/${projectId}`);
      return response.data.project;
    },
    enabled: !!projectId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, Error, CreateProjectRequest>({
    mutationFn: async (projectData) => {
      const response = await apiService.post<{ project: Project }>('/projects', projectData);
      return response.data.project;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects', data.workspaceId] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, Error, { projectId: string; data: Partial<CreateProjectRequest> }>({
    mutationFn: async ({ projectId, data }) => {
      const response = await apiService.patch<{ project: Project }>(`/projects/${projectId}`, data);
      return response.data.project;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project', data.id] });
      queryClient.invalidateQueries({ queryKey: ['projects', data.workspaceId] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { projectId: string; workspaceId: string }>({
    mutationFn: async ({ projectId }) => {
      await apiService.delete(`/projects/${projectId}`);
    },
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] });
    },
  });
};
