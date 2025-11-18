import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

// Auth hooks
export function useLogin() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      apiClient.login(email, password),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: ({
      email,
      password,
      firstName,
      lastName,
      organizationId,
    }: {
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      organizationId?: string;
    }) => apiClient.register(email, password, firstName, lastName, organizationId),
  });
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => apiClient.getMe(),
    retry: false,
  });
}

// Dashboard hooks
export function useDashboards() {
  return useQuery({
    queryKey: ['dashboards'],
    queryFn: () => apiClient.get('/dashboards'),
  });
}

export function useDashboard(id: string) {
  return useQuery({
    queryKey: ['dashboard', id],
    queryFn: () => apiClient.get(`/dashboards/${id}`),
    enabled: !!id,
  });
}

export function useCreateDashboard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.post('/dashboards', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
  });
}

export function useUpdateDashboard(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.patch(`/dashboards/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
  });
}

export function useDeleteDashboard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/dashboards/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
  });
}

// Data Source hooks
export function useDataSources() {
  return useQuery({
    queryKey: ['dataSources'],
    queryFn: () => apiClient.get('/data-sources'),
  });
}

export function useDataSource(id: string) {
  return useQuery({
    queryKey: ['dataSource', id],
    queryFn: () => apiClient.get(`/data-sources/${id}`),
    enabled: !!id,
  });
}

export function useCreateDataSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.post('/data-sources', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dataSources'] });
    },
  });
}

export function useTestDataSource() {
  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/data-sources/${id}/test`),
  });
}

// Query hooks
export function useQueries() {
  return useQuery({
    queryKey: ['queries'],
    queryFn: () => apiClient.get('/queries'),
  });
}

export function useQueryDetail(id: string) {
  return useQuery({
    queryKey: ['query', id],
    queryFn: () => apiClient.get(`/queries/${id}`),
    enabled: !!id,
  });
}

export function useCreateQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.post('/queries', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queries'] });
    },
  });
}

export function useExecuteQuery() {
  return useMutation({
    mutationFn: ({ id, parameters }: { id: string; parameters?: any }) =>
      apiClient.post(`/queries/${id}/execute`, { parameters }),
  });
}

// Widget hooks
export function useWidgets(dashboardId: string) {
  return useQuery({
    queryKey: ['widgets', dashboardId],
    queryFn: () => apiClient.get(`/widgets?dashboardId=${dashboardId}`),
    enabled: !!dashboardId,
  });
}

export function useCreateWidget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.post('/widgets', data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['widgets', variables.dashboardId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.dashboardId] });
    },
  });
}

export function useUpdateWidget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiClient.patch(`/widgets/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['widget', variables.id] });
    },
  });
}

export function useDeleteWidget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/widgets/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['widgets'] });
    },
  });
}
