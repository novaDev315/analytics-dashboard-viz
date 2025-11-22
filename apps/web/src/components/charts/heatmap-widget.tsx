'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface HeatmapWidgetProps {
  widget: any;
  className?: string;
}

export function HeatmapWidget({ widget, className }: HeatmapWidgetProps) {
  const [data, setData] = useState<any[]>([]);
  const executeQuery = useExecuteQuery();

  useEffect(() => {
    if (widget.queryId) {
      executeQuery.mutate(
        { id: widget.queryId },
        {
          onSuccess: (result) => {
            setData(result.data || []);
          },
        }
      );
    } else {
      // Demo data - matrix format
      const demoData = [];
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 24; j++) {
          demoData.push({
            day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
            hour: j,
            value: Math.floor(Math.random() * 100),
          });
        }
      }
      setData(demoData);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Heatmap';
  const colorScheme = config.colorScheme || 'blue';

  // Get color based on value
  const getColor = (value: number) => {
    const intensity = value / 100;
    if (colorScheme === 'blue') {
      return `rgba(59, 130, 246, ${intensity})`;
    } else if (colorScheme === 'red') {
      return `rgba(239, 68, 68, ${intensity})`;
    } else if (colorScheme === 'green') {
      return `rgba(16, 185, 129, ${intensity})`;
    }
    return `rgba(139, 92, 246, ${intensity})`;
  };

  // Group data by day
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="overflow-auto">
            <div className="inline-grid gap-1" style={{ gridTemplateColumns: `auto repeat(24, 1fr)` }}>
              {/* Header row */}
              <div className="text-xs font-medium p-1"></div>
              {hours.map((hour) => (
                <div key={hour} className="text-xs text-center p-1">
                  {hour}
                </div>
              ))}

              {/* Data rows */}
              {days.map((day) => (
                <>
                  <div key={`${day}-label`} className="text-xs font-medium p-1">
                    {day}
                  </div>
                  {hours.map((hour) => {
                    const cell = data.find((d) => d.day === day && d.hour === hour);
                    const value = cell?.value || 0;
                    return (
                      <div
                        key={`${day}-${hour}`}
                        className="w-6 h-6 rounded-sm cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-blue-500"
                        style={{ backgroundColor: getColor(value) }}
                        title={`${day} ${hour}:00 - ${value}`}
                      />
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
