'use client';

import { useState } from 'react';
import { Download, FileText, Image, FileSpreadsheet, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api-client';

interface ExportDialogProps {
  dashboardId: string;
  dashboardName: string;
}

const EXPORT_FORMATS = [
  { value: 'pdf', label: 'PDF Document', icon: FileText, description: 'Best for sharing and printing' },
  { value: 'png', label: 'PNG Image', icon: Image, description: 'Best for presentations' },
  { value: 'xlsx', label: 'Excel Spreadsheet', icon: FileSpreadsheet, description: 'Best for data analysis' },
];

export function ExportDialog({ dashboardId, dashboardName }: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{ downloadUrl: string } | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setExportResult(null);

    try {
      const endpoint = format === 'xlsx' ? 'excel' : format;
      const response = await apiClient.post(`/export/dashboard/${dashboardId}/${endpoint}`);
      setExportResult(response.data);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const selectedFormat = EXPORT_FORMATS.find((f) => f.value === format);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Dashboard</DialogTitle>
          <DialogDescription>
            Export "{dashboardName}" in your preferred format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXPORT_FORMATS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    <div className="flex items-center gap-2">
                      <f.icon className="h-4 w-4" />
                      {f.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedFormat && (
              <p className="text-sm text-muted-foreground">
                {selectedFormat.description}
              </p>
            )}
          </div>

          {exportResult && (
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">
                Export ready!
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Your export has been generated successfully.
              </p>
              <Button
                size="sm"
                className="mt-2 gap-2"
                onClick={() => window.open(exportResult.downloadUrl, '_blank')}
              >
                <Download className="h-4 w-4" />
                Download {format.toUpperCase()}
              </Button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
