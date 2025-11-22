'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ZAxis } from 'recharts';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface ScatterChartWidgetProps {
  widget: any;
  className?: string;
}

export function ScatterChartWidget({ widget, className }: ScatterChartWidgetProps) {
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
        { x: 100, y: 200, z: 200 },
        { x: 120, y: 100, z: 260 },
        { x: 170, y: 300, z: 400 },
        { x: 140, y: 250, z: 280 },
        { x: 150, y: 400, z: 500 },
        { x: 110, y: 280, z: 200 },
      ]);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Scatter Chart';
  const xKey = config.xAxis || 'x';
  const yKey = config.yAxis || 'y';
  const zKey = config.zAxis || 'z';
  const color = config.color || '#ec4899';

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} name={xKey} />
              <YAxis dataKey={yKey} name={yKey} />
              <ZAxis dataKey={zKey} range={[60, 400]} name={zKey} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              <Scatter name="Data" data={data} fill={color} />
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
