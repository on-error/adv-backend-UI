import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type DashboardStats, type AnalyticsData } from '../../types';

export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await apiService.get<{ stats: DashboardStats }>('/metrics/dashboard');
      console.log('response', response.data.stats);
      return response.data.stats;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useAnalytics = (workspaceId?: string, dateRange?: { start: string; end: string }) => {
  return useQuery<AnalyticsData>({
    queryKey: ['analytics', workspaceId, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (workspaceId) params.append('workspaceId', workspaceId);
      if (dateRange) {
        params.append('startDate', dateRange.start);
        params.append('endDate', dateRange.end);
      }

      const response = await apiService.get<{ analytics: AnalyticsData }>(
        `/metrics/analytics?${params.toString()}`
      );
      return response.data.analytics;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useWorkspaceMetrics = (workspaceId: string) => {
  return useQuery<{
    totalProjects: number;
    activeUsers: number;
    pendingTasks: number;
    completedTasks: number;
    taskCompletionRate: number;
  }>({
    queryKey: ['workspaceMetrics', workspaceId],
    queryFn: async () => {
      const response = await apiService.get<{
        metrics: {
          totalProjects: number;
          activeUsers: number;
          pendingTasks: number;
          completedTasks: number;
          taskCompletionRate: number;
        };
      }>(`/metrics/workspace/${workspaceId}`);
      return response.data.metrics;
    },
    enabled: !!workspaceId,
    staleTime: 30 * 1000, // 30 seconds
  });
};
