import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "positive" | "negative" | "warning";
}

export default function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  variant = "default" 
}: StatCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "positive":
        return "border-chart-2/20 bg-chart-2/5";
      case "negative":
        return "border-destructive/20 bg-destructive/5";
      case "warning":
        return "border-chart-3/20 bg-chart-3/5";
      default:
        return "";
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case "positive":
        return "text-chart-2";
      case "negative":
        return "text-destructive";
      case "warning":
        return "text-chart-3";
      default:
        return "text-primary";
    }
  };

  return (
    <Card className={getVariantStyles()}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${getIconColor()}`} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold" data-testid={`stat-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {value}
          </div>
          {trend && (
            <div className={`text-xs ${trend.isPositive ? 'text-chart-2' : 'text-destructive'}`}>
              {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}