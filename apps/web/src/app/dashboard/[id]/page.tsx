'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDashboard } from '@/hooks/use-api';
import {
  ArrowLeft,
  Plus,
  Settings,
  Share2,
  Download,
  RefreshCw,
} from 'lucide-react';
import { LineChartWidget } from '@/components/charts/line-chart';
import { BarChartWidget } from '@/components/charts/bar-chart';
import { PieChartWidget } from '@/components/charts/pie-chart';
import { TableWidget } from '@/components/charts/table-widget';
import { MetricWidget } from '@/components/charts/metric-widget';
import { ScatterChartWidget } from '@/components/charts/scatter-chart';
import { HeatmapWidget } from '@/components/charts/heatmap-widget';
import { AreaChartWidget } from '@/components/charts/area-chart';

export default function DashboardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: dashboard, isLoading, refetch } = useDashboard(id);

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
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Not Found</h2>
          <p className="text-gray-600 mb-4">
            The dashboard you're looking for doesn't exist or you don't have access to it.
          </p>
          <Button onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboards
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboards
        </Button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{dashboard.name}</h1>
            {dashboard.description && (
              <p className="text-gray-600 mt-1">{dashboard.description}</p>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Widget
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      {!dashboard.widgets || dashboard.widgets.length === 0 ? (
        <Card className="p-12 text-center">
          <h3 className="text-xl font-semibold mb-2">No widgets yet</h3>
          <p className="text-gray-600 mb-6">Add widgets to visualize your data</p>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Widget
          </Button>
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
    </div>
  );
}
