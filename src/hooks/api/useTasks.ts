import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type Task, type CreateTaskRequest, type UpdateTaskRequest } from '../../types';

export const useTasks = (projectId: string) => {
  return useQuery<Task[]>({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const response = await apiService.get<{ tasks: Task[] }>(`/projects/${projectId}/tasks`);
      return response.data.tasks;
    },
    enabled: !!projectId,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });
};

export const useTask = (taskId: string) => {
  return useQuery<Task>({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const response = await apiService.get<{ task: Task }>(`/projects/tasks/${taskId}`);
      return response.data.task;
    },
    enabled: !!taskId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, CreateTaskRequest>({
    mutationFn: async (taskData) => {
      const response = await apiService.post<{ task: Task }>(`/projects/${taskData.projectId}/tasks`, taskData);
      return response.data.task;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', data.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', data.projectId] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, { taskId: string; data: UpdateTaskRequest }>({
    mutationFn: async ({ taskId, data }) => {
      const response = await apiService.patch<{ updatedTask: Task }>(`/projects/tasks/${taskId}`, data);
      return response.data.updatedTask;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['task', data.id] });
      queryClient.invalidateQueries({ queryKey: ['tasks', data.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', data.projectId] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { taskId: string; projectId: string }>({
    mutationFn: async ({ taskId }) => {
      await apiService.delete(`/projects/tasks/${taskId}`);
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, { taskId: string; status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'; workspaceId: string; projectId: string }, { previousTasks?: Task[]; projectId: string }>({
    mutationFn: async ({ taskId, status, workspaceId }) => {
      const response = await apiService.patch<{ updatedTask: Task }>(`/projects/tasks/${taskId}`, {
        taskStatus: status,
        workspaceId,
      });
      return response.data.updatedTask;
    },
    // Optimistic update to avoid refetches and loader flicker
    onMutate: async ({ taskId, status, projectId }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', projectId] });

      const previousTasks = queryClient.getQueryData<Task[]>(['tasks', projectId]);

      if (previousTasks) {
        const updatedTasks = previousTasks.map((t) =>
          t.id === taskId ? { ...t, taskStatus: status } : t
        );
        queryClient.setQueryData(['tasks', projectId], updatedTasks);
      }

      return { previousTasks, projectId };
    },
    onError: (_err, _variables, context) => {
      if (context && context.previousTasks) {
        queryClient.setQueryData(['tasks', context.projectId], context.previousTasks);
      }
    },
    onSettled: () => {
      // Background revalidation without clearing the list
      // We deliberately avoid forcing immediate refetch to keep UI smooth; rely on cache policies
    },
  });
};
