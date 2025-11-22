'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface AreaChartWidgetProps {
  widget: any;
  className?: string;
}

export function AreaChartWidget({ widget, className }: AreaChartWidgetProps) {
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
      // Demo data
      setData([
        { name: 'Jan', value: 4000, target: 2400 },
        { name: 'Feb', value: 3000, target: 1398 },
        { name: 'Mar', value: 2000, target: 9800 },
        { name: 'Apr', value: 2780, target: 3908 },
        { name: 'May', value: 1890, target: 4800 },
        { name: 'Jun', value: 2390, target: 3800 },
        { name: 'Jul', value: 3490, target: 4300 },
      ]);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Area Chart';
  const xKey = config.xAxis || 'name';
  const yKey = config.yAxis || 'value';
  const color = config.color || '#06b6d4';

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke={color}
                fill={color}
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
