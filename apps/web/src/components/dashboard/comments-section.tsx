'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatDistance } from 'date-fns';
import { MessageSquare, Send, Trash2 } from 'lucide-react';

interface CommentsSectionProps {
  dashboardId: string;
}

export function CommentsSection({ dashboardId }: CommentsSectionProps) {
  const [newComment, setNewComment] = useState('');
  const queryClient = useQueryClient();

  // Fetch comments
  const { data: comments, isLoading } = useQuery({
    queryKey: ['comments', dashboardId],
    queryFn: () => apiClient.get(`/dashboards/${dashboardId}/comments`),
  });

  // Create comment mutation
  const createComment = useMutation({
    mutationFn: (content: string) =>
      apiClient.post(`/dashboards/${dashboardId}/comments`, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', dashboardId] });
      setNewComment('');
    },
  });

  // Delete comment mutation
  const deleteComment = useMutation({
    mutationFn: (commentId: string) => apiClient.delete(`/comments/${commentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', dashboardId] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      createComment.mutate(newComment);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Comments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comment Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button type="submit" disabled={createComment.isPending || !newComment.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>

        {/* Comments List */}
        <div className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-gray-500 text-center py-4">Loading comments...</p>
          ) : !comments || comments.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            comments.map((comment: any) => (
              <div key={comment.id} className="border-l-2 border-blue-500 pl-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {comment.user?.firstName || comment.user?.email || 'Anonymous'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDistance(new Date(comment.createdAt), new Date(), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{comment.content}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteComment.mutate(comment.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
