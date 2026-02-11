
'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert as AlertType } from '@/lib/types';
import { suggestSafetyImprovements } from '@/ai/flows/suggest-safety-improvements';
import { Bot, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

interface SafetyReportCardProps {
  alerts: AlertType[];
}

export function SafetyReportCard({ alerts }: SafetyReportCardProps) {
  const [suggestions, setSuggestions] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    setLoading(true);
    setSuggestions('');
    try {
      if (alerts.length === 0) {
        setSuggestions(
          'No alerts recorded today. The site is operating safely!'
        );
        return;
      }
      const alertLogs = alerts
        .map(
          (a) =>
            `- ${a.timestamp?.toDate().toLocaleString()}: ${a.workerName} (${
              a.violationType
            }) in ${a.zone}`
        )
        .join('\n');

      const result = await suggestSafetyImprovements({ alertLogs });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error('Failed to generate safety report:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Report',
        description: 'Could not generate safety suggestions at this time.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI Safety Assistant
        </CardTitle>
        <CardDescription>
          Generate safety improvements based on today's alerts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateReport} disabled={loading} className="w-full">
          {loading ? 'Analyzing...' : 'Generate Suggestions'}
          {!loading && <Sparkles className="ml-2 h-4 w-4" />}
        </Button>
        {(loading || suggestions) && (
            <div className="p-4 border rounded-lg bg-muted/50">
            <ScrollArea className="h-[120px]">
                {loading && (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                )}
                {suggestions && (
                <p className="text-sm whitespace-pre-wrap">{suggestions}</p>
                )}
            </ScrollArea>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
