'use client'

type FilterType = 'all' | 'support' | 'contribution' | 'order'

type ActivityFilterProps = {
  onFilterChange: (filter: FilterType) => void
  currentFilter: FilterType
  orderLabel?: string
}

export function ActivityFilter({ onFilterChange, currentFilter, orderLabel = 'Échanges' }: ActivityFilterProps) {
  return (
    <div className="mx-4 mb-6 p-1 bg-card rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-1 border border-border">
      <button
        type="button"
        aria-pressed={currentFilter === 'all'}
        onClick={() => onFilterChange('all')}
        className={`flex-1 py-2 rounded-lg text-sm transition-all ${
          currentFilter === 'all'
            ? 'bg-muted text-foreground font-semibold shadow-sm'
            : 'text-muted-foreground hover:text-foreground font-medium'
        }`}
      >
        Tout
      </button>
      <button
        type="button"
        aria-pressed={currentFilter === 'support'}
        onClick={() => onFilterChange('support')}
        className={`flex-1 py-2 rounded-lg text-sm transition-all ${
          currentFilter === 'support'
            ? 'bg-muted text-foreground font-semibold shadow-sm'
            : 'text-muted-foreground hover:text-foreground font-medium'
        }`}
      >
        Soutiens
      </button>
      <button
        type="button"
        aria-pressed={currentFilter === 'contribution'}
        onClick={() => onFilterChange('contribution')}
        className={`flex-1 py-2 rounded-lg text-sm transition-all ${
          currentFilter === 'contribution'
            ? 'bg-muted text-foreground font-semibold shadow-sm'
            : 'text-muted-foreground hover:text-foreground font-medium'
        }`}
      >
        Contributions
      </button>
      <button
        type="button"
        aria-pressed={currentFilter === 'order'}
        onClick={() => onFilterChange('order')}
        className={`flex-1 py-2 rounded-lg text-sm transition-all ${
          currentFilter === 'order'
            ? 'bg-muted text-foreground font-semibold shadow-sm'
            : 'text-muted-foreground hover:text-foreground font-medium'
        }`}
      >
        {orderLabel}
      </button>
    </div>
  )
}
