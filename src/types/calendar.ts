export type MonitoringKind = 'normal' | 'special'

export interface MonitoringPeriod {
  id: string
  label: string
  kind: MonitoringKind
  startDate: string
  endDate: string
}

