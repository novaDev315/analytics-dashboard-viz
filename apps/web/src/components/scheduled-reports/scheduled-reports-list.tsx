'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Mail, Play, Pause, Trash2, Plus, Loader2, CheckCircle, XCircle } from 'lucide-react';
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

interface ScheduledReport {
  id: string;
  name: string;
  scheduleCron: string;
  deliveryMethod: string;
  recipients: string[];
  format: string;
  isActive: boolean;
  lastRunAt: string | null;
  nextRunAt: string | null;
  dashboard: { id: string; name: string };
  executions: { id: string; status: string; createdAt: string }[];
}

const CRON_PRESETS = [
  { value: '0 9 * * 1', label: 'Every Monday at 9 AM' },
  { value: '0 9 * * 1-5', label: 'Weekdays at 9 AM' },
  { value: '0 9 * * *', label: 'Daily at 9 AM' },
  { value: '0 9 1 * *', label: 'First of month at 9 AM' },
  { value: '0 9 * * 0', label: 'Every Sunday at 9 AM' },
];

export function ScheduledReportsList() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newReport, setNewReport] = useState({
    name: '',
    dashboardId: '',
    scheduleCron: '0 9 * * 1',
    deliveryMethod: 'email',
    recipients: '',
    format: 'pdf',
  });

  const { data: reports, isLoading } = useQuery({
    queryKey: ['scheduled-reports'],
    queryFn: async () => {
      const response = await apiClient.get('/scheduled-reports');
      return response.data as ScheduledReport[];
    },
  });

  const { data: dashboards } = useQuery({
    queryKey: ['dashboards'],
    queryFn: async () => {
      const response = await apiClient.get('/dashboards');
      return response.data;
    },
  });

  const createReport = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post('/scheduled-reports', {
        ...data,
        recipients: data.recipients.split(',').map((e: string) => e.trim()),
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
      setIsCreateOpen(false);
      setNewReport({
        name: '',
        dashboardId: '',
        scheduleCron: '0 9 * * 1',
        deliveryMethod: 'email',
        recipients: '',
        format: 'pdf',
      });
    },
  });

  const toggleReport = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/scheduled-reports/${id}/toggle`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
    },
  });

  const runNow = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/scheduled-reports/${id}/run`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
    },
  });

  const deleteReport = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/scheduled-reports/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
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
          <h2 className="text-2xl font-bold">Scheduled Reports</h2>
          <p className="text-muted-foreground">
            Automatically send dashboards to your team on a schedule
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Report
        </Button>
      </div>

      <div className="grid gap-4">
        {reports?.map((report) => (
          <Card key={report.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-lg">{report.name}</CardTitle>
                  <Badge variant={report.isActive ? 'default' : 'secondary'}>
                    {report.isActive ? 'Active' : 'Paused'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={report.isActive}
                    onCheckedChange={() => toggleReport.mutate(report.id)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => runNow.mutate(report.id)}
                    disabled={runNow.isPending}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteReport.mutate(report.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <CardDescription>
                Dashboard: {report.dashboard.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {CRON_PRESETS.find((p) => p.value === report.scheduleCron)?.label ||
                      report.scheduleCron}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{report.recipients.length} recipients</span>
                </div>
                <Badge variant="outline">{report.format.toUpperCase()}</Badge>
                {report.lastRunAt && (
                  <span className="text-muted-foreground">
                    Last run: {formatDistanceToNow(new Date(report.lastRunAt))} ago
                  </span>
                )}
                {report.nextRunAt && (
                  <span className="text-muted-foreground">
                    Next run: {formatDistanceToNow(new Date(report.nextRunAt))}
                  </span>
                )}
              </div>
              {report.executions.length > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Recent:</span>
                  {report.executions.slice(0, 5).map((exec) => (
                    <Badge
                      key={exec.id}
                      variant={exec.status === 'success' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {exec.status === 'success' ? (
                        <CheckCircle className="mr-1 h-3 w-3" />
                      ) : (
                        <XCircle className="mr-1 h-3 w-3" />
                      )}
                      {exec.status}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Scheduled Report</DialogTitle>
            <DialogDescription>
              Set up automatic report delivery for your dashboard
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Report Name</Label>
              <Input
                value={newReport.name}
                onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                placeholder="Weekly Sales Report"
              />
            </div>
            <div className="space-y-2">
              <Label>Dashboard</Label>
              <Select
                value={newReport.dashboardId}
                onValueChange={(value) => setNewReport({ ...newReport, dashboardId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select dashboard" />
                </SelectTrigger>
                <SelectContent>
                  {dashboards?.map((d: any) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Schedule</Label>
              <Select
                value={newReport.scheduleCron}
                onValueChange={(value) => setNewReport({ ...newReport, scheduleCron: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CRON_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Recipients (comma-separated emails)</Label>
              <Input
                value={newReport.recipients}
                onChange={(e) => setNewReport({ ...newReport, recipients: e.target.value })}
                placeholder="user@example.com, team@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Format</Label>
              <Select
                value={newReport.format}
                onValueChange={(value) => setNewReport({ ...newReport, format: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createReport.mutate(newReport)}
              disabled={!newReport.name || !newReport.dashboardId || !newReport.recipients}
            >
              {createReport.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Create Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
