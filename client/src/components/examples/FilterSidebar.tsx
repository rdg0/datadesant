import FilterSidebar, { FilterOptions } from '../FilterSidebar';
import { useState } from 'react';

export default function FilterSidebarExample() {
  // todo: remove mock functionality
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: 'week',
    sentiment: ['negative'],
    categories: ['Доставка', 'ПВЗ'],
    pvzLocation: '',
    severity: ['high', 'medium']
  });

  const handleFiltersChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
    console.log('Filters updated:', newFilters);
  };

  const handleReset = () => {
    setFilters({
      dateRange: '',
      sentiment: [],
      categories: [],
      pvzLocation: '',
      severity: []
    });
  };

  return (
    <div className="p-4 max-w-sm">
      <FilterSidebar 
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onReset={handleReset}
      />
    </div>
  );
}