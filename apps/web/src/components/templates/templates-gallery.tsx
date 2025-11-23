'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { LayoutGrid, Loader2, ArrowRight, BarChart3, TrendingUp, Users, DollarSign, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { apiClient } from '@/lib/api-client';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  widgetCount: number;
  thumbnail?: string;
  isBuiltin: boolean;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  sales: DollarSign,
  marketing: TrendingUp,
  engineering: Wrench,
  finance: BarChart3,
  customer: Users,
};

export function TemplatesGallery() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [dashboardName, setDashboardName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: templates, isLoading } = useQuery({
    queryKey: ['templates', selectedCategory],
    queryFn: async () => {
      const params = selectedCategory ? `?category=${selectedCategory}` : '';
      const response = await apiClient.get(`/templates${params}`);
      return response.data as Template[];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['template-categories'],
    queryFn: async () => {
      const response = await apiClient.get('/templates/categories');
      return response.data as { id: string; name: string; count: number }[];
    },
  });

  const createFromTemplate = useMutation({
    mutationFn: async ({ templateId, name }: { templateId: string; name: string }) => {
      const response = await apiClient.post(`/templates/${templateId}/create`, { name });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
      router.push(`/dashboard/${data.id}`);
    },
  });

  const handleCreateDashboard = () => {
    if (selectedTemplate && dashboardName.trim()) {
      createFromTemplate.mutate({
        templateId: selectedTemplate.id,
        name: dashboardName,
      });
    }
  };

  const openTemplateDialog = (template: Template) => {
    setSelectedTemplate(template);
    setDashboardName(template.name);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Templates</h2>
          <p className="text-muted-foreground">
            Start with a pre-built template and customize it to your needs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={selectedCategory === null ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Button>
          {categories?.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
              <Badge variant="outline" className="ml-1.5">
                {cat.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {templates?.map((template) => {
          const CategoryIcon = CATEGORY_ICONS[template.category] || LayoutGrid;
          return (
            <Card key={template.id} className="group hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <CategoryIcon className="h-6 w-6" />
                  </div>
                  <Badge variant="outline">{template.category}</Badge>
                </div>
                <CardTitle className="mt-4">{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <LayoutGrid className="h-4 w-4" />
                    {template.widgetCount} widgets
                  </div>
                  {template.isBuiltin && (
                    <Badge variant="secondary" className="text-xs">
                      Built-in
                    </Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground"
                  variant="outline"
                  onClick={() => openTemplateDialog(template)}
                >
                  Use Template
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Dashboard from Template</DialogTitle>
            <DialogDescription>
              Create a new dashboard based on the "{selectedTemplate?.name}" template.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium">Dashboard Name</label>
            <Input
              value={dashboardName}
              onChange={(e) => setDashboardName(e.target.value)}
              placeholder="Enter dashboard name"
              className="mt-1.5"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateDashboard}
              disabled={!dashboardName.trim() || createFromTemplate.isPending}
            >
              {createFromTemplate.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Dashboard'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
