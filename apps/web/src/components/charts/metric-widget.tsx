'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2, TrendingUp, TrendingDown } from 'lucide-react';
import { formatNumber } from '@/lib/utils';

interface MetricWidgetProps {
  widget: any;
  className?: string;
}

export function MetricWidget({ widget, className }: MetricWidgetProps) {
  const [value, setValue] = useState<number>(0);
  const [change, setChange] = useState<number>(0);
  const executeQuery = useExecuteQuery();

  useEffect(() => {
    if (widget.queryId) {
      executeQuery.mutate(
        { id: widget.queryId },
        {
          onSuccess: (result) => {
            const data = result.data || [];
            if (data.length > 0) {
              const firstRow = data[0];
              const valueKey = Object.keys(firstRow)[0];
              setValue(firstRow[valueKey] || 0);
            }
          },
        }
      );
    } else {
      // Demo data
      setValue(12543);
      setChange(12.5);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Metric';
  const prefix = config.prefix || '';
  const suffix = config.suffix || '';
  const color = config.color || '#3b82f6';

  const isPositive = change >= 0;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <div>
            <div className="text-3xl font-bold" style={{ color }}>
              {prefix}
              {formatNumber(value)}
              {suffix}
            </div>
            {change !== 0 && (
              <div className="flex items-center gap-1 mt-2">
                {isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
                <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {Math.abs(change)}%
                </span>
                <span className="text-sm text-gray-500">vs last period</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
