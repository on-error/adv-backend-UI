import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type Notification } from '../../types';

export const useNotifications = (page: number = 1, limit: number = 10) => {
  return useQuery<{ notifications: Notification[]; total: number }>({
    queryKey: ['notifications', page, limit],
    queryFn: async () => {
      const response = await apiService.get<{ notifications: Notification[]; total: number }>(
        `/notifications?page=${page}&limit=${limit}`
      );
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useUnreadNotifications = () => {
  return useQuery<number>({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => {
      const response = await apiService.get<{ count: number }>('/notifications/unread');
      return response.data.count;
    },
    staleTime: 30 * 1000, // 30 seconds
    // refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (notificationId) => {
      await apiService.patch(`/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (notificationId) => {
      await apiService.delete(`/notifications/${notificationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
    },
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      await apiService.patch('/notifications/mark-all-read');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
    },
  });
};
