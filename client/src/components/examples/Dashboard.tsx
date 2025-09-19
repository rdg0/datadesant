import Dashboard from '../Dashboard';

export default function DashboardExample() {
  // todo: remove mock functionality
  const mockAnalysisResults = [
    {
      text: "Отличная доставка, пришло быстро!",
      sentiment: "positive" as const,
      topics: ["доставка"],
      entities: [],
      confidence: 0.95
    },
    {
      text: "Долго ждал в ПВЗ, очереди огромные",
      sentiment: "negative" as const,
      topics: ["ПВЗ", "очереди"],
      entities: [],
      confidence: 0.88
    },
    {
      text: "Обычная доставка, ничего особенного",
      sentiment: "neutral" as const,
      topics: ["доставка"],
      entities: [],
      confidence: 0.67
    }
  ];

  return (
    <div className="p-4">
      <Dashboard analysisResults={mockAnalysisResults} isLoading={false} />
    </div>
  );
}