'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface BarChartWidgetProps {
  widget: any;
  className?: string;
}

export function BarChartWidget({ widget, className }: BarChartWidgetProps) {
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
        { name: 'Product A', sales: 4000 },
        { name: 'Product B', sales: 3000 },
        { name: 'Product C', sales: 2000 },
        { name: 'Product D', sales: 2780 },
        { name: 'Product E', sales: 1890 },
      ]);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Bar Chart';
  const xKey = config.xAxis || 'name';
  const yKey = config.yAxis || 'sales';
  const color = config.color || '#8b5cf6';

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
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={yKey} fill={color} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
