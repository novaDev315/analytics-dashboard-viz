'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Trash2, Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { RoleBadge } from './role-badge';
import { apiClient } from '@/lib/api-client';

interface Share {
  id: string;
  email: string;
  permissions: 'viewer' | 'editor';
  expiresAt?: string;
}

interface DashboardPermissionsProps {
  dashboardId: string;
  shares: Share[];
  isOwner: boolean;
}

export function DashboardPermissions({ dashboardId, shares, isOwner }: DashboardPermissionsProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [newShare, setNewShare] = useState({ email: '', permissions: 'viewer' as const });

  const addShare = useMutation({
    mutationFn: async (data: { email: string; permissions: string }) => {
      const response = await apiClient.post(`/dashboards/${dashboardId}/share`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] });
      setNewShare({ email: '', permissions: 'viewer' });
    },
  });

  const removeShare = useMutation({
    mutationFn: async (shareId: string) => {
      await apiClient.delete(`/dashboards/${dashboardId}/share/${shareId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] });
    },
  });

  const updateShare = useMutation({
    mutationFn: async ({ shareId, permissions }: { shareId: string; permissions: string }) => {
      const response = await apiClient.patch(`/dashboards/${dashboardId}/share/${shareId}`, {
        permissions,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] });
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Users className="h-4 w-4" />
          Share
          {shares.length > 0 && (
            <span className="ml-1 text-xs bg-primary/10 px-1.5 rounded-full">
              {shares.length}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Dashboard</DialogTitle>
          <DialogDescription>
            Manage who has access to this dashboard
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Add new share */}
          {isOwner && (
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Email address"
                  type="email"
                  value={newShare.email}
                  onChange={(e) => setNewShare({ ...newShare, email: e.target.value })}
                />
              </div>
              <Select
                value={newShare.permissions}
                onValueChange={(value: 'viewer' | 'editor') =>
                  setNewShare({ ...newShare, permissions: value })
                }
              >
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                </SelectContent>
              </Select>
              <Button
                size="icon"
                onClick={() => addShare.mutate(newShare)}
                disabled={!newShare.email || addShare.isPending}
              >
                {addShare.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}

          {/* Existing shares */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">People with access</Label>
            {shares.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No one else has access to this dashboard yet
              </p>
            ) : (
              <div className="space-y-2">
                {shares.map((share) => (
                  <div
                    key={share.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {share.email.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{share.email}</p>
                        {share.expiresAt && (
                          <p className="text-xs text-muted-foreground">
                            Expires: {new Date(share.expiresAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isOwner ? (
                        <>
                          <Select
                            value={share.permissions}
                            onValueChange={(value) =>
                              updateShare.mutate({ shareId: share.id, permissions: value })
                            }
                          >
                            <SelectTrigger className="w-24 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="viewer">Viewer</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => removeShare.mutate(share.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      ) : (
                        <RoleBadge role={share.permissions} size="sm" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
