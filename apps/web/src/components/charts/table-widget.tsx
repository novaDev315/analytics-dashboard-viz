'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useExecuteQuery } from '@/hooks/use-api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface TableWidgetProps {
  widget: any;
  className?: string;
}

export function TableWidget({ widget, className }: TableWidgetProps) {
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
        { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Editor' },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Viewer' },
      ]);
    }
  }, [widget.queryId]);

  const config = widget.config || {};
  const title = config.title || 'Table';

  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {executeQuery.isPending ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          </div>
        ) : (
          <div className="overflow-auto max-h-96">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="px-4 py-2 text-left font-medium text-gray-700 border-b"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    {columns.map((column) => (
                      <td key={column} className="px-4 py-2 border-b">
                        {typeof row[column] === 'object'
                          ? JSON.stringify(row[column])
                          : String(row[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
