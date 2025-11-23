'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface AutoRefreshProps {
  onRefresh: () => void;
  defaultInterval?: number;
}

const REFRESH_INTERVALS = [
  { value: 0, label: 'Off' },
  { value: 10, label: '10 seconds' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: 300, label: '5 minutes' },
  { value: 600, label: '10 minutes' },
  { value: 1800, label: '30 minutes' },
];

export function AutoRefresh({ onRefresh, defaultInterval = 0 }: AutoRefreshProps) {
  const [interval, setInterval_] = useState(defaultInterval);
  const [isPaused, setIsPaused] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(interval);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
      setLastRefresh(new Date());
      setCountdown(interval);
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh, interval]);

  // Auto-refresh timer
  useEffect(() => {
    if (interval === 0 || isPaused) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          handleRefresh();
          return interval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [interval, isPaused, handleRefresh]);

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const formatCountdown = (seconds: number) => {
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return `${seconds}s`;
  };

  const selectedInterval = REFRESH_INTERVALS.find((i) => i.value === interval);

  return (
    <div className="flex items-center gap-2">
      {/* Manual Refresh Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="gap-2"
      >
        <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        Refresh
      </Button>

      {/* Auto-refresh Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            {interval > 0 ? (
              <>
                <span>{selectedInterval?.label}</span>
                {!isPaused && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                    {formatCountdown(countdown)}
                  </Badge>
                )}
              </>
            ) : (
              'Auto-refresh'
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {REFRESH_INTERVALS.map((item) => (
            <DropdownMenuItem
              key={item.value}
              onClick={() => {
                setInterval_(item.value);
                setCountdown(item.value);
                setIsPaused(false);
              }}
            >
              {item.label}
              {interval === item.value && <span className="ml-auto">✓</span>}
            </DropdownMenuItem>
          ))}
          {interval > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={togglePause}>
                {isPaused ? (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </>
                )}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Status indicator */}
      {interval > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <div
            className={`h-2 w-2 rounded-full ${
              isPaused ? 'bg-yellow-500' : 'bg-green-500 animate-pulse'
            }`}
          />
          {isPaused ? 'Paused' : 'Live'}
        </div>
      )}

      {/* Last refresh time */}
      {lastRefresh && (
        <span className="text-xs text-muted-foreground">
          Last: {lastRefresh.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}
