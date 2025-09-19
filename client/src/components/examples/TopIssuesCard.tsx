import TopIssuesCard from '../TopIssuesCard';

export default function TopIssuesCardExample() {
  // todo: remove mock functionality
  const mockIssues = [
    {
      id: "1",
      category: "Доставка",
      description: "Длительное время доставки в удаленные регионы",
      count: 156,
      severity: "high" as const,
      trend: "up" as const
    },
    {
      id: "2", 
      category: "ПВЗ",
      description: "Очереди в пунктах выдачи в часы пик",
      count: 142,
      severity: "medium" as const,
      trend: "stable" as const
    },
    {
      id: "3",
      category: "Сотрудники",
      description: "Недостаточная вежливость персонала",
      count: 98,
      severity: "medium" as const,
      trend: "down" as const
    },
    {
      id: "4",
      category: "Упаковка",
      description: "Повреждения при транспортировке",
      count: 87,
      severity: "high" as const,
      trend: "up" as const
    },
    {
      id: "5",
      category: "Приложение",
      description: "Ошибки в мобильном приложении при отслеживании",
      count: 76,
      severity: "low" as const,
      trend: "stable" as const
    }
  ];

  const handleViewDetails = (issueId: string) => {
    console.log('Viewing details for issue:', issueId);
  };

  return (
    <div className="p-4">
      <TopIssuesCard issues={mockIssues} onViewDetails={handleViewDetails} />
    </div>
  );
}