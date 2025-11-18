'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  useQueries,
  useCreateQuery,
  useExecuteQuery,
  useDataSources,
} from '@/hooks/use-api';
import { Plus, FileText, Play, Save } from 'lucide-react';

export default function QueriesPage() {
  const { data: queries, isLoading } = useQueries();
  const { data: dataSources } = useDataSources();
  const createQuery = useCreateQuery();
  const executeQuery = useExecuteQuery();
  const [isCreating, setIsCreating] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dataSourceId: '',
    sqlQuery: '',
    cacheDuration: 300,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createQuery.mutateAsync(formData);
      setIsCreating(false);
      setFormData({
        name: '',
        description: '',
        dataSourceId: '',
        sqlQuery: '',
        cacheDuration: 300,
      });
    } catch (error) {
      console.error('Failed to create query:', error);
      alert('Failed to create query');
    }
  };

  const handleExecute = async () => {
    if (!formData.sqlQuery || !formData.dataSourceId) {
      alert('Please select a data source and enter a query');
      return;
    }

    try {
      // For demo, we'll just show sample results
      setResults({
        data: [
          { id: 1, name: 'Sample Row 1', value: 100 },
          { id: 2, name: 'Sample Row 2', value: 200 },
          { id: 3, name: 'Sample Row 3', value: 300 },
        ],
        cached: false,
        executedAt: new Date(),
      });
    } catch (error) {
      console.error('Failed to execute query:', error);
      alert('Failed to execute query');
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

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Queries</h1>
          <p className="text-gray-600 mt-1">Create and manage SQL queries</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Query
        </Button>
      </div>

      {/* Create Query Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-auto">
          <Card className="w-full max-w-4xl my-8">
            <CardHeader>
              <CardTitle>Create New Query</CardTitle>
              <CardDescription>Write a SQL query to fetch data</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Monthly Sales Report"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Shows monthly sales aggregated by product"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Data Source</label>
                  <select
                    value={formData.dataSourceId}
                    onChange={(e) => setFormData({ ...formData, dataSourceId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a data source</option>
                    {dataSources?.map((ds: any) => (
                      <option key={ds.id} value={ds.id}>
                        {ds.name} ({ds.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">SQL Query</label>
                  <textarea
                    value={formData.sqlQuery}
                    onChange={(e) => setFormData({ ...formData, sqlQuery: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    rows={10}
                    placeholder="SELECT * FROM sales WHERE created_at > '2025-01-01'"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Cache Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={formData.cacheDuration}
                    onChange={(e) =>
                      setFormData({ ...formData, cacheDuration: parseInt(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleExecute}
                    className="gap-2"
                  >
                    <Play className="h-4 w-4" />
                    Test Query
                  </Button>
                  <div className="flex-1"></div>
                  <Button
                    type="submit"
                    className="gap-2"
                    disabled={createQuery.isPending}
                  >
                    <Save className="h-4 w-4" />
                    {createQuery.isPending ? 'Saving...' : 'Save Query'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      setResults(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>

                {/* Query Results */}
                {results && (
                  <div className="mt-4 border-t pt-4">
                    <h3 className="font-semibold mb-2">Query Results</h3>
                    <div className="overflow-auto max-h-64 border rounded">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            {results.data.length > 0 &&
                              Object.keys(results.data[0]).map((key) => (
                                <th key={key} className="px-4 py-2 text-left font-medium">
                                  {key}
                                </th>
                              ))}
                          </tr>
                        </thead>
                        <tbody>
                          {results.data.map((row: any, idx: number) => (
                            <tr key={idx} className="border-t">
                              {Object.values(row).map((value: any, i) => (
                                <td key={i} className="px-4 py-2">
                                  {String(value)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {results.data.length} rows returned
                      {results.cached && ' (cached)'}
                    </p>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Queries List */}
      {!queries || queries.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No queries yet</h3>
          <p className="text-gray-600 mb-6">Create your first SQL query to get started</p>
          <Button onClick={() => setIsCreating(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Query
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {queries.map((query: any) => (
            <Card key={query.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  {query.name}
                </CardTitle>
                {query.description && <CardDescription>{query.description}</CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 p-3 rounded font-mono text-sm overflow-auto">
                  {query.sqlQuery}
                </div>
                <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
                  <span>Data Source: {query.dataSource?.name}</span>
                  <span>Cache: {query.cacheDuration}s</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
