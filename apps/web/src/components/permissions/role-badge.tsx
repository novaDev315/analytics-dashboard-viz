'use client';

import { Shield, Eye, Edit, Crown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type Role = 'admin' | 'editor' | 'viewer';

interface RoleBadgeProps {
  role: Role;
  showIcon?: boolean;
  size?: 'sm' | 'default';
}

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    icon: Crown,
    variant: 'default' as const,
    className: 'bg-purple-500 hover:bg-purple-600',
  },
  editor: {
    label: 'Editor',
    icon: Edit,
    variant: 'default' as const,
    className: 'bg-blue-500 hover:bg-blue-600',
  },
  viewer: {
    label: 'Viewer',
    icon: Eye,
    variant: 'secondary' as const,
    className: '',
  },
};

export function RoleBadge({ role, showIcon = true, size = 'default' }: RoleBadgeProps) {
  const config = ROLE_CONFIG[role];
  const Icon = config.icon;

  return (
    <Badge
      variant={config.variant}
      className={`${config.className} ${size === 'sm' ? 'text-xs px-1.5 py-0' : ''}`}
    >
      {showIcon && <Icon className={`${size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} mr-1`} />}
      {config.label}
    </Badge>
  );
}
