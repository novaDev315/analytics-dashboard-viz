'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface LineChartWidgetProps {
  widget: any;
  className?: string;
}

export function LineChartWidget({ widget, className }: LineChartWidgetProps) {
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
      // Demo data if no query
      setData([
        { name: 'Jan', value: 400 },
        { name: 'Feb', value: 300 },
        { name: 'Mar', value: 600 },
        { name: 'Apr', value: 800 },
        { name: 'May', value: 500 },
        { name: 'Jun', value: 900 },
      ]);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Line Chart';
  const xKey = config.xAxis || 'name';
  const yKey = config.yAxis || 'value';
  const color = config.color || '#3b82f6';

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={yKey} stroke={color} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
