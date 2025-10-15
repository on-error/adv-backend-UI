import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { type AuditLog } from '../../types';

interface AuditLogFilters {
  userId?: string;
  entity?: string;
  entityId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const useAuditLogs = (filters: AuditLogFilters = {}) => {
  const {
    userId,
    entity,
    entityId,
    startDate,
    endDate,
    page = 1,
    limit = 20,
  } = filters;

  return useQuery<{ auditLogs: AuditLog[]; total: number; page: number; totalPages: number }>({
    queryKey: ['auditLogs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (userId) params.append('userId', userId);
      if (entity) params.append('entity', entity);
      if (entityId) params.append('entityId', entityId);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const response = await apiService.get<{
        auditLogs: AuditLog[];
        total: number;
        page: number;
        totalPages: number;
      }>(`/audit-logs?${params.toString()}`);
      
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useAuditLog = (logId: string) => {
  return useQuery<AuditLog>({
    queryKey: ['auditLog', logId],
    queryFn: async () => {
      const response = await apiService.get<{ auditLog: AuditLog }>(`/audit-logs/${logId}`);
      return response.data.auditLog;
    },
    enabled: !!logId,
    staleTime: 30 * 1000, // 30 seconds
  });
};
