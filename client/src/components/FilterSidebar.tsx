import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Filter, RotateCcw } from "lucide-react";
import { useState } from "react";

export interface FilterOptions {
  dateRange: string;
  sentiment: string[];
  categories: string[];
  pvzLocation: string;
  severity: string[];
}

interface FilterSidebarProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset: () => void;
}

export default function FilterSidebar({ filters, onFiltersChange, onReset }: FilterSidebarProps) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
  };

  const handleSentimentChange = (sentiment: string, checked: boolean) => {
    const newSentiments = checked
      ? [...localFilters.sentiment, sentiment]
      : localFilters.sentiment.filter(s => s !== sentiment);
    handleFilterChange('sentiment', newSentiments);
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...localFilters.categories, category]
      : localFilters.categories.filter(c => c !== category);
    handleFilterChange('categories', newCategories);
  };

  const handleSeverityChange = (severity: string, checked: boolean) => {
    const newSeverities = checked
      ? [...localFilters.severity, severity]
      : localFilters.severity.filter(s => s !== severity);
    handleFilterChange('severity', newSeverities);
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
    console.log('Filters applied:', localFilters);
  };

  const resetFilters = () => {
    const defaultFilters: FilterOptions = {
      dateRange: '',
      sentiment: [],
      categories: [],
      pvzLocation: '',
      severity: []
    };
    setLocalFilters(defaultFilters);
    onReset();
    console.log('Filters reset');
  };

  const sentimentOptions = [
    { id: 'positive', label: 'Положительные', color: 'text-chart-2' },
    { id: 'negative', label: 'Негативные', color: 'text-destructive' },
    { id: 'neutral', label: 'Нейтральные', color: 'text-muted-foreground' }
  ];

  const categoryOptions = [
    'Доставка',
    'ПВЗ',
    'Сотрудники',
    'Упаковка',
    'Приложение',
    'Тарифы',
    'Трекинг'
  ];

  const severityOptions = [
    { id: 'low', label: 'Низкая', color: 'text-muted-foreground' },
    { id: 'medium', label: 'Средняя', color: 'text-chart-3' },
    { id: 'high', label: 'Высокая', color: 'text-destructive' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-primary" />
          Фильтры
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Date Range */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Период</Label>
          <Select 
            value={localFilters.dateRange} 
            onValueChange={(value) => handleFilterChange('dateRange', value)}
          >
            <SelectTrigger data-testid="select-date-range">
              <SelectValue placeholder="Выберите период" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Сегодня</SelectItem>
              <SelectItem value="week">Неделя</SelectItem>
              <SelectItem value="month">Месяц</SelectItem>
              <SelectItem value="quarter">Квартал</SelectItem>
              <SelectItem value="year">Год</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* PVZ Location */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">ПВЗ / Локация</Label>
          <Input
            placeholder="Введите номер ПВЗ или город"
            value={localFilters.pvzLocation}
            onChange={(e) => handleFilterChange('pvzLocation', e.target.value)}
            data-testid="input-pvz-location"
          />
        </div>

        {/* Sentiment */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Тональность</Label>
          <div className="space-y-2">
            {sentimentOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`sentiment-${option.id}`}
                  checked={localFilters.sentiment.includes(option.id)}
                  onCheckedChange={(checked) => handleSentimentChange(option.id, !!checked)}
                  data-testid={`checkbox-sentiment-${option.id}`}
                />
                <Label 
                  htmlFor={`sentiment-${option.id}`}
                  className={`text-sm cursor-pointer ${option.color}`}
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Категории</Label>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {categoryOptions.map((category) => (
              <div key={category} className="flex items-center space-x-2">
                <Checkbox
                  id={`category-${category}`}
                  checked={localFilters.categories.includes(category)}
                  onCheckedChange={(checked) => handleCategoryChange(category, !!checked)}
                  data-testid={`checkbox-category-${category.toLowerCase()}`}
                />
                <Label 
                  htmlFor={`category-${category}`}
                  className="text-sm cursor-pointer"
                >
                  {category}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Severity */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Критичность</Label>
          <div className="space-y-2">
            {severityOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`severity-${option.id}`}
                  checked={localFilters.severity.includes(option.id)}
                  onCheckedChange={(checked) => handleSeverityChange(option.id, !!checked)}
                  data-testid={`checkbox-severity-${option.id}`}
                />
                <Label 
                  htmlFor={`severity-${option.id}`}
                  className={`text-sm cursor-pointer ${option.color}`}
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-4 border-t">
          <Button onClick={applyFilters} className="w-full" data-testid="button-apply-filters">
            Применить фильтры
          </Button>
          <Button
            variant="outline"
            onClick={resetFilters}
            className="w-full"
            data-testid="button-reset-filters"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Сбросить
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}