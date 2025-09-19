import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Eye } from "lucide-react";

interface Issue {
  id: string;
  category: string;
  description: string;
  count: number;
  severity: "low" | "medium" | "high";
  trend: "up" | "down" | "stable";
}

interface TopIssuesCardProps {
  issues: Issue[];
  onViewDetails: (issueId: string) => void;
}

export default function TopIssuesCard({ issues, onViewDetails }: TopIssuesCardProps) {
  const getSeverityVariant = (severity: Issue['severity']) => {
    switch (severity) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "outline";
    }
  };

  const getTrendIcon = (trend: Issue['trend']) => {
    switch (trend) {
      case "up":
        return <span className="text-destructive">↗</span>;
      case "down":
        return <span className="text-chart-2">↘</span>;
      case "stable":
        return <span className="text-muted-foreground">→</span>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Топ-5 проблем
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {issues.map((issue, index) => (
            <div key={issue.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-start gap-3 flex-1">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-lg font-bold text-muted-foreground">
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {issue.category}
                      </Badge>
                      <Badge 
                        variant={getSeverityVariant(issue.severity)}
                        className="text-xs"
                      >
                        {issue.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground line-clamp-2">
                      {issue.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-sm font-medium" data-testid={`issue-count-${issue.id}`}>
                      {issue.count} упоминаний
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      {getTrendIcon(issue.trend)}
                      тренд
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails(issue.id)}
                    data-testid={`button-view-details-${issue.id}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}