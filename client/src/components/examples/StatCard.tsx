import StatCard from '../StatCard';
import { MessageSquare, TrendingUp, AlertTriangle, ThumbsDown } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
      <StatCard
        title="Всего отзывов"
        value="1,234"
        icon={MessageSquare}
        trend={{ value: 12, isPositive: true }}
      />
      <StatCard
        title="Положительные"
        value="856"
        icon={TrendingUp}
        variant="positive"
        trend={{ value: 8, isPositive: true }}
      />
      <StatCard
        title="Жалобы"
        value="234"
        icon={ThumbsDown}
        variant="negative"
        trend={{ value: 5, isPositive: false }}
      />
      <StatCard
        title="Требуют внимания"
        value="144"
        icon={AlertTriangle}
        variant="warning"
        trend={{ value: 3, isPositive: false }}
      />
    </div>
  );
}