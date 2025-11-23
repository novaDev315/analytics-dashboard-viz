'use client';

import { useState } from 'react';
import { X, Table, Download, Filter, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DrilldownData {
  title: string;
  clickedValue: string;
  clickedLabel: string;
  data: Record<string, any>[];
  breadcrumb: { label: string; value: string }[];
}

interface WidgetDrilldownProps {
  isOpen: boolean;
  onClose: () => void;
  drilldownData: DrilldownData | null;
  onDrillDeeper?: (row: Record<string, any>) => void;
  onExport?: () => void;
}

export function WidgetDrilldown({
  isOpen,
  onClose,
  drilldownData,
  onDrillDeeper,
  onExport,
}: WidgetDrilldownProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  if (!drilldownData) return null;

  const columns = drilldownData.data.length > 0 ? Object.keys(drilldownData.data[0]) : [];

  const sortedData = [...drilldownData.data].sort((a, b) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return sortDirection === 'asc'
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const formatValue = (value: any) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return String(value);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Table className="h-5 w-5" />
            {drilldownData.title}
          </SheetTitle>
          <SheetDescription>
            Detailed data for {drilldownData.clickedLabel}: {drilldownData.clickedValue}
          </SheetDescription>
        </SheetHeader>

        {/* Breadcrumb */}
        {drilldownData.breadcrumb.length > 0 && (
          <div className="flex items-center gap-1 py-3 text-sm">
            <span className="text-muted-foreground">Path:</span>
            {drilldownData.breadcrumb.map((item, index) => (
              <div key={index} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                <Badge variant="secondary">{item.label}: {item.value}</Badge>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 py-3 border-b">
          <Badge variant="outline">
            {drilldownData.data.length} records
          </Badge>
          <div className="flex-1" />
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          )}
        </div>

        {/* Data Table */}
        <ScrollArea className="h-[calc(100vh-280px)] mt-4">
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="px-4 py-3 text-left font-medium cursor-pointer hover:bg-muted transition-colors"
                      onClick={() => handleSort(column)}
                    >
                      <div className="flex items-center gap-1">
                        {column}
                        {sortColumn === column && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                  {onDrillDeeper && <th className="px-4 py-3 w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y">
                {sortedData.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    {columns.map((column) => (
                      <td key={column} className="px-4 py-3">
                        {formatValue(row[column])}
                      </td>
                    ))}
                    {onDrillDeeper && (
                      <td className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDrillDeeper(row)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollArea>

        {/* Summary */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-background">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Showing {sortedData.length} records</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="mr-2 h-4 w-4" />
              Close
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Hook to use drill-down functionality
export function useDrilldown() {
  const [drilldownState, setDrilldownState] = useState<{
    isOpen: boolean;
    data: DrilldownData | null;
  }>({
    isOpen: false,
    data: null,
  });

  const openDrilldown = (data: DrilldownData) => {
    setDrilldownState({ isOpen: true, data });
  };

  const closeDrilldown = () => {
    setDrilldownState({ isOpen: false, data: null });
  };

  return {
    ...drilldownState,
    openDrilldown,
    closeDrilldown,
  };
}
