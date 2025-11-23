'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScheduledReportsList } from '@/components/scheduled-reports/scheduled-reports-list';
import { AlertsList } from '@/components/alerts/alerts-list';

export default function ReportsPage() {
  return (
    <div className="container py-8">
      <Tabs defaultValue="scheduled" className="space-y-6">
        <TabsList>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>
        <TabsContent value="scheduled">
          <ScheduledReportsList />
        </TabsContent>
        <TabsContent value="alerts">
          <AlertsList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
