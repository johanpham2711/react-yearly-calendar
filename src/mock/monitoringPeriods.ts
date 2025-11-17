import type { MonitoringPeriod } from '../types/calendar'

export const mockMonitoringPeriods: MonitoringPeriod[] = [
  {
    id: 'normal-h1',
    label: 'Normal monitoring H1',
    kind: 'normal',
    startDate: '2025-01-01',
    endDate: '2025-06-30',
  },
  {
    id: 'special-golden-week',
    label: 'Golden week focus',
    kind: 'special',
    startDate: '2025-04-25',
    endDate: '2025-05-10',
  },
  {
    id: 'normal-h2',
    label: 'Normal monitoring H2',
    kind: 'normal',
    startDate: '2025-08-01',
    endDate: '2025-12-31',
  },
  {
    id: 'special-year-end',
    label: 'Year end audit',
    kind: 'special',
    startDate: '2025-12-15',
    endDate: '2026-01-05',
  },
]

