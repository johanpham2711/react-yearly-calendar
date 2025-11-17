import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import CssBaseline from '@mui/material/CssBaseline'
import Divider from '@mui/material/Divider'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import dayjs from 'dayjs'
import { YearCalendar } from './components/YearCalendar'
import { mockMonitoringPeriods } from './mock/monitoringPeriods'
import type { MonitoringPeriod } from './types/calendar'

const theme = createTheme({
  palette: {
    background: {
      default: '#f5f7fb',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Segoe UI", system-ui, sans-serif',
  },
})

const CURRENT_YEAR = dayjs().year()
const YEARS = Array.from({ length: 5 }, (_, index) => CURRENT_YEAR - 1 + index)

function App() {
  const [year, setYear] = useState(CURRENT_YEAR)

  const periodsForYear = useMemo(
    () =>
      mockMonitoringPeriods.filter((period) => {
        const startYear = dayjs(period.startDate).year()
        const endYear = dayjs(period.endDate).year()
        return year >= startYear && year <= endYear
      }),
    [year],
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Supervisory Calendar
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Yearly view of planned monitoring periods with standard and special phases.
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 1fr)' },
              gap: 3,
            }}
          >
            <YearCalendar year={year} periods={periodsForYear} />
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Calendar controls
              </Typography>
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel id="year-select-label">Year</InputLabel>
                <Select
                  labelId="year-select-label"
                  label="Year"
                  value={year}
                  onChange={(event) => setYear(Number(event.target.value))}
                >
                  {YEARS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Divider sx={{ mb: 3 }} />
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Active monitoring periods
              </Typography>
              <List dense disablePadding>
                {periodsForYear.map((period) => (
                  <ListItem key={period.id} disableGutters sx={{ py: 1 }}>
                    <PeriodListItem period={period} />
                  </ListItem>
                ))}
                {periodsForYear.length === 0 && (
                  <ListItem disableGutters sx={{ py: 1 }}>
                    <ListItemText
                      primary="No periods in this year."
                      primaryTypographyProps={{ color: 'text.secondary' }}
                    />
                  </ListItem>
                )}
              </List>
            </Paper>
          </Box>
        </Stack>
      </Container>
    </ThemeProvider>
  )
}

type PeriodListItemProps = {
  period: MonitoringPeriod
}

function PeriodListItem({ period }: PeriodListItemProps) {
  const start = dayjs(period.startDate).format('MMM DD, YYYY')
  const end = dayjs(period.endDate).format('MMM DD, YYYY')
  return (
    <ListItemText
      primary={period.label}
      secondary={`${start} → ${end}`}
      secondaryTypographyProps={{ color: 'text.secondary' }}
      primaryTypographyProps={{
        fontWeight: 600,
        color: period.kind === 'special' ? 'error.main' : 'primary.main',
      }}
    />
  )
}

export default App
