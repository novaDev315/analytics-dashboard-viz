# Analytics Dashboard - New Features Documentation

This document describes the 8 high-value features added to enhance the analytics platform experience.

---

## 1. Scheduled Reports & Alerts

### Backend Implementation
**Location**: `apps/api/src/scheduled-reports/` and `apps/api/src/alerts/`

**Features**:
- Create scheduled reports with cron expressions
- Email, Slack, and webhook delivery methods
- Multiple export formats (PDF, PNG, CSV)
- Run reports on-demand
- Enable/disable reports
- Track execution history
- Alert threshold monitoring with custom conditions

**API Endpoints**:
```
POST   /scheduled-reports          - Create scheduled report
GET    /scheduled-reports          - List all reports
GET    /scheduled-reports/:id      - Get report details
PATCH  /scheduled-reports/:id      - Update report
DELETE /scheduled-reports/:id      - Delete report
POST   /scheduled-reports/:id/run  - Run report immediately
POST   /scheduled-reports/:id/toggle - Enable/disable report

POST   /alerts                     - Create alert
GET    /alerts                     - List all alerts
GET    /alerts/:id                 - Get alert details
PATCH  /alerts/:id                 - Update alert
DELETE /alerts/:id                 - Delete alert
POST   /alerts/:id/toggle          - Enable/disable alert
POST   /alerts/:id/check           - Check alert condition
```

### Frontend Components
**Location**: `apps/web/src/components/scheduled-reports/` and `apps/web/src/components/alerts/`

**Usage**:
```tsx
import { ScheduledReportsList } from '@/components/scheduled-reports/scheduled-reports-list';
import { AlertsList } from '@/components/alerts/alerts-list';

// In your page
<ScheduledReportsList />
<AlertsList />
```

**Page**: `/reports` - Tabbed interface for both reports and alerts

---

## 2. Global Filters & Date Range Picker

### Component
**Location**: `apps/web/src/components/dashboard/global-filters.tsx`

**Features**:
- Date range presets (Today, Last 7/30/90 days, This month, etc.)
- Custom date range selection
- Dynamic filter builder (field, operator, value)
- Support for multiple filters
- Filter operators: equals, not equals, contains, starts with, ends with, greater than, less than
- Cross-widget filtering support

**Usage**:
```tsx
import { GlobalFilters } from '@/components/dashboard/global-filters';

<GlobalFilters
  onDateRangeChange={(range) => console.log(range)}
  onFiltersChange={(filters) => console.log(filters)}
  availableFields={['status', 'category', 'region']}
/>
```

**Date Range Structure**:
```typescript
interface DateRange {
  from: Date;
  to: Date;
  label: string;
}
```

**Filter Structure**:
```typescript
interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
}
```

---

## 3. Export Capabilities

### Backend Implementation
**Location**: `apps/api/src/export/`

**Supported Formats**:
- **PDF**: Dashboard snapshots for sharing and printing
- **PNG**: Dashboard images for presentations
- **Excel**: Multi-sheet workbooks with widget data
- **CSV**: Widget data export for analysis

**API Endpoints**:
```
POST /export/dashboard/:id/pdf    - Export dashboard as PDF
POST /export/dashboard/:id/png    - Export dashboard as PNG
POST /export/dashboard/:id/excel  - Export dashboard as Excel
POST /export/widget/:id/csv       - Export widget data as CSV
POST /export/query/:id?format=csv - Export query results
```

### Frontend Component
**Location**: `apps/web/src/components/dashboard/export-dialog.tsx`

**Usage**:
```tsx
import { ExportDialog } from '@/components/dashboard/export-dialog';

<ExportDialog
  dashboardId="dashboard-uuid"
  dashboardName="Sales Dashboard"
/>
```

---

## 4. Dashboard Templates

### Backend Implementation
**Location**: `apps/api/src/templates/`

**Pre-built Templates**:
1. **Sales Overview**: Revenue, orders, conversion metrics
2. **Marketing Analytics**: Traffic, campaigns, engagement
3. **Engineering Metrics**: Deployments, uptime, performance
4. **Finance Dashboard**: P&L, cash flow, margins
5. **Customer Success**: NPS, CSAT, churn, satisfaction

**API Endpoints**:
```
GET  /templates                    - List all templates
GET  /templates/categories         - Get template categories
GET  /templates/:id                - Get template details
POST /templates/:id/create         - Create dashboard from template
POST /templates/save               - Save dashboard as template
```

### Frontend Component
**Location**: `apps/web/src/components/templates/templates-gallery.tsx`

**Usage**:
```tsx
import { TemplatesGallery } from '@/components/templates/templates-gallery';

<TemplatesGallery />
```

**Page**: `/templates` - Browse and create from templates

**Template Structure**:
```typescript
interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  widgetCount: number;
  widgets: {
    widgetType: string;
    config: Record<string, any>;
    position: { x: number; y: number; w: number; h: number };
  }[];
}
```

---

## 5. Role-Based Access Control (RBAC)

### Permission System
**Location**: `apps/web/src/components/permissions/`

**Roles**:
- **Admin**: Full access to all features
- **Editor**: Can create and edit dashboards, queries, data sources
- **Viewer**: Read-only access

**Permissions**:
```typescript
type Permission =
  | 'dashboard:create' | 'dashboard:edit' | 'dashboard:delete'
  | 'dashboard:share' | 'dashboard:view'
  | 'widget:create' | 'widget:edit' | 'widget:delete'
  | 'query:create' | 'query:edit' | 'query:delete' | 'query:execute'
  | 'datasource:create' | 'datasource:edit' | 'datasource:delete'
  | 'user:manage' | 'settings:manage'
  | 'export:pdf' | 'export:csv' | 'report:schedule';
```

### Components

**Permission Provider**:
```tsx
import { PermissionProvider } from '@/components/permissions/permission-guard';

<PermissionProvider role="editor">
  <YourApp />
</PermissionProvider>
```

**Permission Gate**:
```tsx
import { PermissionGate } from '@/components/permissions/permission-guard';

<PermissionGate permission="dashboard:create">
  <Button>Create Dashboard</Button>
</PermissionGate>

// Or with multiple permissions
<PermissionGate permissions={['dashboard:edit', 'widget:edit']} requireAll>
  <EditButton />
</PermissionGate>
```

**Permission Hook**:
```tsx
import { usePermissions } from '@/components/permissions/permission-guard';

const { hasPermission, role } = usePermissions();

if (hasPermission('dashboard:create')) {
  // Show create button
}
```

**Dashboard Sharing**:
```tsx
import { DashboardPermissions } from '@/components/permissions/dashboard-permissions';

<DashboardPermissions
  dashboardId="dashboard-uuid"
  shares={shares}
  isOwner={true}
/>
```

---

## 6. Widget Drill-down

### Component
**Location**: `apps/web/src/components/dashboard/widget-drilldown.tsx`

**Features**:
- Click chart elements to see underlying data
- Sortable data table view
- Breadcrumb navigation for hierarchical drill-down
- Export drilldown data
- Column sorting (ascending/descending)

**Usage**:
```tsx
import { WidgetDrilldown, useDrilldown } from '@/components/dashboard/widget-drilldown';

function MyChart() {
  const { isOpen, data, openDrilldown, closeDrilldown } = useDrilldown();

  const handleChartClick = (clickedData) => {
    openDrilldown({
      title: 'Revenue Details',
      clickedValue: clickedData.value,
      clickedLabel: clickedData.label,
      data: [/* array of records */],
      breadcrumb: [
        { label: 'Region', value: 'US' },
        { label: 'State', value: 'CA' }
      ],
    });
  };

  return (
    <>
      <Chart onClick={handleChartClick} />
      <WidgetDrilldown
        isOpen={isOpen}
        onClose={closeDrilldown}
        drilldownData={data}
        onExport={() => exportData()}
      />
    </>
  );
}
```

---

## 7. Auto-Refresh & Live Data

### Component
**Location**: `apps/web/src/components/dashboard/auto-refresh.tsx`

**Features**:
- Configurable refresh intervals: 10s, 30s, 1m, 5m, 10m, 30m
- Manual refresh button
- Pause/resume functionality
- Live status indicator
- Countdown timer display
- Last refresh timestamp

**Usage**:
```tsx
import { AutoRefresh } from '@/components/dashboard/auto-refresh';

<AutoRefresh
  onRefresh={async () => {
    await refetchData();
  }}
  defaultInterval={60} // 60 seconds
/>
```

**Intervals**:
```typescript
const REFRESH_INTERVALS = [
  { value: 0, label: 'Off' },
  { value: 10, label: '10 seconds' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: 300, label: '5 minutes' },
  { value: 600, label: '10 minutes' },
  { value: 1800, label: '30 minutes' },
];
```

---

## 8. Dark Mode

### Theme System
**Location**: `apps/web/src/components/theme/`

**Features**:
- Three modes: Light, Dark, System (follows OS preference)
- Persistent theme preference (localStorage)
- Smooth transitions between themes
- System preference detection

**Setup**:
```tsx
// In your root layout
import { ThemeProvider } from '@/components/theme/theme-provider';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider defaultTheme="system" storageKey="analytics-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Theme Toggle Component**:
```tsx
import { ThemeToggle } from '@/components/theme/theme-toggle';

// In your header/navbar
<ThemeToggle />
```

**Using Theme in Components**:
```tsx
import { useTheme } from '@/components/theme/theme-provider';

function MyComponent() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  return (
    <div>
      Current theme: {theme} (resolves to: {resolvedTheme})
      <button onClick={() => setTheme('dark')}>Dark Mode</button>
    </div>
  );
}
```

**CSS Classes**:
The theme provider automatically adds `.light` or `.dark` class to the root `<html>` element. Style your components accordingly:

```css
/* Light mode styles */
.my-component {
  background-color: white;
  color: black;
}

/* Dark mode styles */
.dark .my-component {
  background-color: #1a1a1a;
  color: white;
}
```

---

## Installation

### Backend Dependencies
```bash
cd apps/api
pnpm add cron-parser multer
pnpm add -D @types/multer
```

### Frontend Dependencies
```bash
cd apps/web
pnpm add @radix-ui/react-popover @radix-ui/react-avatar @radix-ui/react-switch @radix-ui/react-label @radix-ui/react-scroll-area
```

---

## Database Updates

The Prisma schema already includes models for:
- `ScheduledReport` and `ReportExecution`
- `Alert`
- `DashboardShare`
- `Activity` (for audit logs)

Run migrations if needed:
```bash
cd apps/api
pnpm db:migrate
pnpm db:generate
```

---

## Integration Examples

### Complete Dashboard Page with All Features

```tsx
'use client';

import { useState } from 'react';
import { GlobalFilters } from '@/components/dashboard/global-filters';
import { AutoRefresh } from '@/components/dashboard/auto-refresh';
import { ExportDialog } from '@/components/dashboard/export-dialog';
import { DashboardPermissions } from '@/components/permissions/dashboard-permissions';
import { PermissionGate } from '@/components/permissions/permission-guard';
import { WidgetDrilldown, useDrilldown } from '@/components/dashboard/widget-drilldown';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export default function DashboardPage({ params }: { params: { id: string } }) {
  const [filters, setFilters] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const drilldown = useDrilldown();

  const handleRefresh = async () => {
    // Refetch dashboard data
  };

  return (
    <div className="space-y-4">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <h1>Sales Dashboard</h1>
        <div className="flex items-center gap-2">
          <AutoRefresh onRefresh={handleRefresh} defaultInterval={300} />
          <ExportDialog dashboardId={params.id} dashboardName="Sales Dashboard" />
          <PermissionGate permission="dashboard:share">
            <DashboardPermissions
              dashboardId={params.id}
              shares={[]}
              isOwner={true}
            />
          </PermissionGate>
          <ThemeToggle />
        </div>
      </div>

      {/* Global filters */}
      <GlobalFilters
        onDateRangeChange={setDateRange}
        onFiltersChange={setFilters}
        availableFields={['region', 'product', 'status']}
      />

      {/* Dashboard widgets */}
      <div className="grid gap-4">
        {/* Your widgets here */}
      </div>

      {/* Drilldown modal */}
      <WidgetDrilldown
        isOpen={drilldown.isOpen}
        onClose={drilldown.closeDrilldown}
        drilldownData={drilldown.data}
      />
    </div>
  );
}
```

---

## API Integration

### Axios Client Setup
```typescript
// lib/api-client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## Performance Considerations

1. **Auto-refresh**: Use appropriate intervals to balance data freshness with API load
2. **Export**: Large dashboards may take time to export; show loading states
3. **Drilldown**: Paginate data for large datasets
4. **Filters**: Debounce filter changes to avoid excessive API calls
5. **Templates**: Cache template data to avoid repeated fetches

---

## Security Notes

1. **RBAC**: Always validate permissions on the backend, not just frontend
2. **Dashboard Sharing**: Implement expiring share tokens
3. **Export**: Rate-limit export endpoints to prevent abuse
4. **Scheduled Reports**: Validate recipient emails and URLs
5. **Alerts**: Sanitize threshold values and conditions

---

## Browser Support

All features support:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Dark mode requires CSS custom properties support.

---

## Troubleshooting

### Common Issues

**Problem**: UI components not rendering
**Solution**: Ensure all Radix UI dependencies are installed and `cn()` utility exists

**Problem**: Theme not persisting
**Solution**: Check localStorage permissions and ThemeProvider setup

**Problem**: Scheduled reports not executing
**Solution**: Verify cron-parser dependency and cron expression validity

**Problem**: Export failing
**Solution**: Check file system permissions for temporary files

**Problem**: Drilldown showing no data
**Solution**: Ensure data structure matches DrilldownData interface

---

## Future Enhancements

Potential improvements for each feature:

1. **Reports**: Add Slack bot integration, custom templates
2. **Filters**: Saved filter presets, filter templates
3. **Export**: Schedule automated exports, cloud storage integration
4. **Templates**: Community template marketplace
5. **RBAC**: Team-based permissions, custom roles
6. **Drilldown**: Multi-level drill paths, drill-across
7. **Auto-refresh**: Smart refresh (only changed data)
8. **Dark Mode**: Custom color themes, theme editor

---

## Support

For issues or questions:
- Check documentation above
- Review component source code
- Check API endpoint responses
- Verify database schema is up to date

---

## License

All features are part of the Analytics Dashboard Platform.
