'use client';

import { use } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { apiClient } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { LineChartWidget } from '@/components/charts/line-chart';
import { BarChartWidget } from '@/components/charts/bar-chart';
import { PieChartWidget } from '@/components/charts/pie-chart';
import { TableWidget } from '@/components/charts/table-widget';
import { MetricWidget } from '@/components/charts/metric-widget';
import { ScatterChartWidget } from '@/components/charts/scatter-chart';
import { HeatmapWidget } from '@/components/charts/heatmap-widget';
import { AreaChartWidget } from '@/components/charts/area-chart';
import { Loader2 } from 'lucide-react';

export default function EmbedDashboardPage({
  params,
}: {
  params: Promise<{ shareToken: string }>;
}) {
  const { shareToken } = use(params);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['shared-dashboard', shareToken],
    queryFn: () => apiClient.get(`/dashboards/shared/${shareToken}`),
  });

  const renderWidget = (widget: any) => {
    const commonProps = {
      key: widget.id,
      widget,
      className: 'h-full',
    };

    switch (widget.widgetType) {
      case 'line':
        return <LineChartWidget {...commonProps} />;
      case 'bar':
        return <BarChartWidget {...commonProps} />;
      case 'pie':
        return <PieChartWidget {...commonProps} />;
      case 'area':
        return <AreaChartWidget {...commonProps} />;
      case 'scatter':
        return <ScatterChartWidget {...commonProps} />;
      case 'heatmap':
        return <HeatmapWidget {...commonProps} />;
      case 'table':
        return <TableWidget {...commonProps} />;
      case 'metric':
        return <MetricWidget {...commonProps} />;
      default:
        return (
          <Card {...commonProps}>
            <CardContent className="flex items-center justify-center h-full">
              <p className="text-gray-500">Unsupported widget type: {widget.widgetType}</p>
            </CardContent>
          </Card>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Not Found</h2>
          <p className="text-gray-600">
            This dashboard is not available or the share link has expired.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 bg-white rounded-lg shadow-sm p-4">
          <h1 className="text-2xl font-bold text-gray-900">{dashboard.name}</h1>
          {dashboard.description && (
            <p className="text-gray-600 mt-1">{dashboard.description}</p>
          )}
        </div>

        {/* Widgets */}
        {!dashboard.widgets || dashboard.widgets.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-600">No widgets to display</p>
          </Card>
        ) : (
          <div className="grid grid-cols-12 gap-4 auto-rows-[200px]">
            {dashboard.widgets.map((widget: any) => {
              const position = widget.position || { x: 0, y: 0, w: 4, h: 2 };
              return (
                <div
                  key={widget.id}
                  className={`col-span-${Math.min(position.w, 12)}`}
                  style={{
                    gridRow: `span ${position.h}`,
                  }}
                >
                  {renderWidget(widget)}
                </div>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Powered by Analytics Dashboard Platform
        </div>
      </div>
    </div>
  );
}
