'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Plus, Trash2, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiClient } from '@/lib/api-client';
import { formatDistanceToNow } from 'date-fns';

interface Alert {
  id: string;
  name: string;
  condition: { metric: string; operator: string };
  threshold: number | null;
  recipients: string[];
  isActive: boolean;
  lastFiredAt: string | null;
}

const OPERATORS = [
  { value: 'gt', label: 'Greater than', symbol: '>' },
  { value: 'lt', label: 'Less than', symbol: '<' },
  { value: 'eq', label: 'Equals', symbol: '=' },
  { value: 'gte', label: 'Greater or equal', symbol: '>=' },
  { value: 'lte', label: 'Less or equal', symbol: '<=' },
];

const METRICS = [
  { value: 'cpu_usage', label: 'CPU Usage (%)' },
  { value: 'memory_usage', label: 'Memory Usage (%)' },
  { value: 'error_rate', label: 'Error Rate (%)' },
  { value: 'response_time', label: 'Response Time (ms)' },
  { value: 'active_users', label: 'Active Users' },
  { value: 'revenue', label: 'Revenue ($)' },
  { value: 'conversion_rate', label: 'Conversion Rate (%)' },
];

export function AlertsList() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAlert, setNewAlert] = useState({
    name: '',
    metric: '',
    operator: 'gt',
    threshold: '',
    recipients: '',
  });

  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: async () => {
      const response = await apiClient.get('/alerts');
      return response.data as Alert[];
    },
  });

  const createAlert = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post('/alerts', {
        name: data.name,
        condition: { metric: data.metric, operator: data.operator },
        threshold: parseFloat(data.threshold),
        recipients: data.recipients.split(',').map((e: string) => e.trim()),
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      setIsCreateOpen(false);
      setNewAlert({
        name: '',
        metric: '',
        operator: 'gt',
        threshold: '',
        recipients: '',
      });
    },
  });

  const toggleAlert = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/alerts/${id}/toggle`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  const deleteAlert = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/alerts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Alerts</h2>
          <p className="text-muted-foreground">
            Get notified when metrics cross important thresholds
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Alert
        </Button>
      </div>

      <div className="grid gap-4">
        {alerts?.map((alert) => {
          const operator = OPERATORS.find((o) => o.value === alert.condition.operator);
          const metric = METRICS.find((m) => m.value === alert.condition.metric);

          return (
            <Card key={alert.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${alert.isActive ? 'bg-primary/10' : 'bg-muted'}`}>
                      <Bell className={`h-4 w-4 ${alert.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{alert.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {metric?.label || alert.condition.metric} {operator?.symbol}{' '}
                        {alert.threshold}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={alert.isActive}
                      onCheckedChange={() => toggleAlert.mutate(alert.id)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteAlert.mutate(alert.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <Badge variant={alert.isActive ? 'default' : 'secondary'}>
                    {alert.isActive ? (
                      <>
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Active
                      </>
                    ) : (
                      'Disabled'
                    )}
                  </Badge>
                  <span className="text-muted-foreground">
                    {alert.recipients.length} recipients
                  </span>
                  {alert.lastFiredAt && (
                    <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3 w-3" />
                      Last fired: {formatDistanceToNow(new Date(alert.lastFiredAt))} ago
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {alerts?.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg">No alerts configured</h3>
              <p className="text-muted-foreground text-center mt-1">
                Create an alert to get notified when metrics cross thresholds
              </p>
              <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Alert
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Alert</DialogTitle>
            <DialogDescription>
              Set up notifications for when metrics cross thresholds
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Alert Name</Label>
              <Input
                value={newAlert.name}
                onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
                placeholder="High CPU Usage Alert"
              />
            </div>
            <div className="space-y-2">
              <Label>Metric</Label>
              <Select
                value={newAlert.metric}
                onValueChange={(value) => setNewAlert({ ...newAlert, metric: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {METRICS.map((metric) => (
                    <SelectItem key={metric.value} value={metric.value}>
                      {metric.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select
                  value={newAlert.operator}
                  onValueChange={(value) => setNewAlert({ ...newAlert, operator: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPERATORS.map((op) => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label} ({op.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Threshold</Label>
                <Input
                  type="number"
                  value={newAlert.threshold}
                  onChange={(e) => setNewAlert({ ...newAlert, threshold: e.target.value })}
                  placeholder="80"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Recipients (comma-separated emails)</Label>
              <Input
                value={newAlert.recipients}
                onChange={(e) => setNewAlert({ ...newAlert, recipients: e.target.value })}
                placeholder="admin@example.com, ops@example.com"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createAlert.mutate(newAlert)}
              disabled={!newAlert.name || !newAlert.metric || !newAlert.threshold || !newAlert.recipients}
            >
              {createAlert.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Create Alert
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
