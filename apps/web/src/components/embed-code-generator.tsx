'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Copy, Check } from 'lucide-react';

interface EmbedCodeGeneratorProps {
  shareToken: string;
  dashboardName: string;
}

export function EmbedCodeGenerator({ shareToken, dashboardName }: EmbedCodeGeneratorProps) {
  const [copied, setCopied] = useState(false);

  const embedUrl = `${window.location.origin}/embed/${shareToken}`;
  const iframeCode = `<iframe
  src="${embedUrl}"
  width="100%"
  height="600"
  frameborder="0"
  title="${dashboardName}"
></iframe>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(iframeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Embed Dashboard</CardTitle>
        <CardDescription>Copy this code to embed the dashboard in your website</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Share URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={embedUrl}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm font-mono"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(embedUrl);
              }}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Embed Code</label>
          <div className="relative">
            <pre className="bg-gray-900 text-gray-100 p-4 rounded-md text-sm overflow-x-auto">
              {iframeCode}
            </pre>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleCopy}
              className="absolute top-2 right-2 gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Usage:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Copy the embed code above</li>
            <li>Paste it into your HTML where you want the dashboard to appear</li>
            <li>Adjust the width and height as needed</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
