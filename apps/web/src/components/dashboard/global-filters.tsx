'use client';

import { useState, useCallback } from 'react';
import { Calendar, Filter, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfYear } from 'date-fns';

interface DateRange {
  from: Date;
  to: Date;
  label: string;
}

interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface GlobalFiltersProps {
  onDateRangeChange?: (range: DateRange) => void;
  onFiltersChange?: (filters: Filter[]) => void;
  availableFields?: string[];
}

const DATE_PRESETS = [
  { label: 'Today', getValue: () => ({ from: new Date(), to: new Date() }) },
  { label: 'Yesterday', getValue: () => ({ from: subDays(new Date(), 1), to: subDays(new Date(), 1) }) },
  { label: 'Last 7 days', getValue: () => ({ from: subDays(new Date(), 7), to: new Date() }) },
  { label: 'Last 30 days', getValue: () => ({ from: subDays(new Date(), 30), to: new Date() }) },
  { label: 'Last 90 days', getValue: () => ({ from: subDays(new Date(), 90), to: new Date() }) },
  { label: 'This month', getValue: () => ({ from: startOfMonth(new Date()), to: new Date() }) },
  { label: 'Last month', getValue: () => ({ from: startOfMonth(subMonths(new Date(), 1)), to: endOfMonth(subMonths(new Date(), 1)) }) },
  { label: 'This year', getValue: () => ({ from: startOfYear(new Date()), to: new Date() }) },
];

const OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Not equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'starts_with', label: 'Starts with' },
  { value: 'ends_with', label: 'Ends with' },
  { value: 'greater_than', label: 'Greater than' },
  { value: 'less_than', label: 'Less than' },
];

export function GlobalFilters({
  onDateRangeChange,
  onFiltersChange,
  availableFields = ['status', 'category', 'region', 'source', 'type'],
}: GlobalFiltersProps) {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: subDays(new Date(), 30),
    to: new Date(),
    label: 'Last 30 days',
  });
  const [filters, setFilters] = useState<Filter[]>([]);
  const [isAddingFilter, setIsAddingFilter] = useState(false);
  const [newFilter, setNewFilter] = useState<Partial<Filter>>({});

  const handleDatePreset = useCallback((preset: typeof DATE_PRESETS[0]) => {
    const { from, to } = preset.getValue();
    const range = { from, to, label: preset.label };
    setDateRange(range);
    onDateRangeChange?.(range);
  }, [onDateRangeChange]);

  const addFilter = useCallback(() => {
    if (newFilter.field && newFilter.operator && newFilter.value) {
      const filter: Filter = {
        id: crypto.randomUUID(),
        field: newFilter.field,
        operator: newFilter.operator,
        value: newFilter.value,
      };
      const updated = [...filters, filter];
      setFilters(updated);
      onFiltersChange?.(updated);
      setNewFilter({});
      setIsAddingFilter(false);
    }
  }, [newFilter, filters, onFiltersChange]);

  const removeFilter = useCallback((id: string) => {
    const updated = filters.filter((f) => f.id !== id);
    setFilters(updated);
    onFiltersChange?.(updated);
  }, [filters, onFiltersChange]);

  const clearAllFilters = useCallback(() => {
    setFilters([]);
    onFiltersChange?.([]);
  }, [onFiltersChange]);

  return (
    <div className="flex flex-wrap items-center gap-2 p-4 bg-muted/30 rounded-lg border">
      {/* Date Range Picker */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            {dateRange.label}
            <ChevronDown className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-2" align="start">
          <div className="space-y-1">
            {DATE_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                variant={dateRange.label === preset.label ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => handleDatePreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
          <div className="border-t mt-2 pt-2">
            <p className="text-xs text-muted-foreground px-2">
              {format(dateRange.from, 'MMM d, yyyy')} - {format(dateRange.to, 'MMM d, yyyy')}
            </p>
          </div>
        </PopoverContent>
      </Popover>

      {/* Active Filters */}
      {filters.map((filter) => (
        <Badge key={filter.id} variant="secondary" className="gap-1 py-1.5">
          <span className="font-medium">{filter.field}</span>
          <span className="text-muted-foreground">{filter.operator.replace('_', ' ')}</span>
          <span>"{filter.value}"</span>
          <button
            onClick={() => removeFilter(filter.id)}
            className="ml-1 hover:text-destructive"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      {/* Add Filter */}
      {isAddingFilter ? (
        <div className="flex items-center gap-2">
          <Select
            value={newFilter.field}
            onValueChange={(value) => setNewFilter({ ...newFilter, field: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Field" />
            </SelectTrigger>
            <SelectContent>
              {availableFields.map((field) => (
                <SelectItem key={field} value={field}>
                  {field}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={newFilter.operator}
            onValueChange={(value) => setNewFilter({ ...newFilter, operator: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Operator" />
            </SelectTrigger>
            <SelectContent>
              {OPERATORS.map((op) => (
                <SelectItem key={op.value} value={op.value}>
                  {op.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input
            type="text"
            placeholder="Value"
            className="h-9 w-32 rounded-md border px-3 text-sm"
            value={newFilter.value || ''}
            onChange={(e) => setNewFilter({ ...newFilter, value: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && addFilter()}
          />
          <Button size="sm" onClick={addFilter}>
            Add
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIsAddingFilter(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="gap-1"
          onClick={() => setIsAddingFilter(true)}
        >
          <Filter className="h-4 w-4" />
          Add Filter
        </Button>
      )}

      {/* Clear All */}
      {filters.length > 0 && (
        <Button variant="ghost" size="sm" onClick={clearAllFilters}>
          Clear all
        </Button>
      )}
    </div>
  );
}
