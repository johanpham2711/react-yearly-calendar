import { useMemo } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import dayjs, { Dayjs } from 'dayjs'
import type { MonitoringKind, MonitoringPeriod } from '../types/calendar'

const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type DayStatus = MonitoringKind | 'none'

type DayCell = {
  date: Dayjs
  inCurrentMonth: boolean
  status: DayStatus
}

type MonthMatrix = DayCell[][]

const STATUS_COLORS: Record<MonitoringKind, { bg: string; border: string }> = {
  normal: { bg: 'rgba(25, 118, 210, 0.12)', border: 'rgba(25, 118, 210, 0.6)' },
  special: { bg: 'rgba(233, 30, 99, 0.12)', border: 'rgba(233, 30, 99, 0.6)' },
}

const getMondayStartOffset = (date: Dayjs) => {
  const day = date.day()
  return day === 0 ? 6 : day - 1
}

const createStatusLookup = (periods: MonitoringPeriod[]) => {
  const lookup = new Map<string, MonitoringKind>()
  periods.forEach((period) => {
    let cursor = dayjs(period.startDate)
    const endDate = dayjs(period.endDate)
    while (cursor.isBefore(endDate) || cursor.isSame(endDate, 'day')) {
      const key = cursor.format('YYYY-MM-DD')
      const existing = lookup.get(key)
      if (existing === 'special') {
        cursor = cursor.add(1, 'day')
        continue
      }
      lookup.set(key, period.kind === 'special' ? 'special' : existing ?? 'normal')
      cursor = cursor.add(1, 'day')
    }
  })
  return lookup
}

const buildMonthMatrix = (
  year: number,
  monthIndex: number,
  lookup: Map<string, MonitoringKind>,
): MonthMatrix => {
  const firstDay = dayjs().year(year).month(monthIndex).date(1)
  const offset = getMondayStartOffset(firstDay)
  const startDate = firstDay.subtract(offset, 'day')
  const matrix: MonthMatrix = []

  for (let week = 0; week < 6; week += 1) {
    const weekRow: DayCell[] = []
    for (let day = 0; day < 7; day += 1) {
      const cursor = startDate.add(week * 7 + day, 'day')
      const key = cursor.format('YYYY-MM-DD')
      const status = lookup.get(key) ?? 'none'
      weekRow.push({
        date: cursor,
        inCurrentMonth: cursor.month() === monthIndex,
        status,
      })
    }
    matrix.push(weekRow)
  }
  return matrix
}

type YearCalendarProps = {
  year: number
  periods: MonitoringPeriod[]
}

export function YearCalendar({ year, periods }: YearCalendarProps) {
  const statusLookup = useMemo(() => createStatusLookup(periods), [periods])

  const months = useMemo(
    () =>
      MONTH_LABELS.map((_, monthIndex) => ({
        name: MONTH_LABELS[monthIndex],
        matrix: buildMonthMatrix(year, monthIndex, statusLookup),
      })),
    [year, statusLookup],
  )

  return (
    <Box component={Paper} elevation={0} sx={{ p: 3, borderRadius: 3, backgroundColor: '#fff' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(1, minmax(0, 1fr))',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 1.5,
        }}
      >
        {months.map((month) => (
          <Paper
            key={month.name}
            variant="outlined"
            sx={{ p: 1.5, borderRadius: 2, backgroundColor: '#fafbff' }}
          >
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              {month.name}
            </Typography>
            <MonthGrid matrix={month.matrix} />
          </Paper>
        ))}
      </Box>
      <Divider sx={{ my: 4 }} />
      <Legend />
    </Box>
  )
}

type MonthGridProps = {
  matrix: MonthMatrix
}

function MonthGrid({ matrix }: MonthGridProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gap: 0.3,
      }}
    >
      {WEEKDAY_LABELS.map((label) => (
        <Typography
          key={label}
          variant="caption"
          textAlign="center"
          fontWeight={600}
          color="text.secondary"
        >
          {label}
        </Typography>
      ))}
      {matrix.map((week, weekIndex) =>
        week.map((cell, dayIndex) => (
          <DayBox
            key={`${cell.date.format('YYYY-MM-DD')}-${weekIndex}-${dayIndex}`}
            cell={cell}
          />
        )),
      )}
    </Box>
  )
}

type DayBoxProps = {
  cell: DayCell
}

function DayBox({ cell }: DayBoxProps) {
  const today = dayjs()
  const isToday = today.isSame(cell.date, 'day')
  const colors = cell.status === 'none' ? null : STATUS_COLORS[cell.status]
  const borderColor = colors ? colors.border : 'rgba(0,0,0,0.06)'
  const backgroundColor = colors ? colors.bg : 'transparent'
  return (
    <Box
      sx={{
        height: 28,
        borderRadius: 1,
        border: `1px solid ${borderColor}`,
        backgroundColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        color: cell.inCurrentMonth ? 'text.primary' : 'text.disabled',
        fontWeight: isToday ? 700 : 500,
        position: 'relative',
      }}
    >
      {cell.date.date()}
      {isToday && (
        <Box
          sx={{
            position: 'absolute',
            inset: 4,
            borderRadius: 1,
            border: '1px dashed rgba(25, 118, 210, 0.8)',
            pointerEvents: 'none',
          }}
        />
      )}
    </Box>
  )
}

function Legend() {
  return (
    <Box display="flex" flexWrap="wrap" gap={1.5}>
      <LegendChip label="Normal monitoring days" kind="normal" />
      <LegendChip label="Special monitoring days" kind="special" />
      <Chip label="No monitoring" variant="outlined" color="default" />
    </Box>
  )
}

type LegendChipProps = {
  label: string
  kind: MonitoringKind
}

function LegendChip({ label, kind }: LegendChipProps) {
  const colors = STATUS_COLORS[kind]
  return (
    <Chip
      label={label}
      sx={{
        borderColor: colors.border,
        backgroundColor: colors.bg,
        fontWeight: 500,
      }}
      variant="outlined"
    />
  )
}

