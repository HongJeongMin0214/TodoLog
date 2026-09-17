import { toDateKey, todayKey } from '../../../lib/date'
import useSelectionStore from '../../../store/useSelectionStore'

interface CalendarDateCellProps {
  date: Date
  inMonth: boolean // 이번 달 날짜인지 (앞뒤 달 칸은 흐리게)
}

function CalendarDateCell({ date, inMonth }: CalendarDateCellProps) {
  const key = toDateKey(date)
  const selectedDate = useSelectionStore((s) => s.selectedDate)
  const setSelectedDate = useSelectionStore((s) => s.setSelectedDate)

  const classes = [
    'calendar-date-cell',
    inMonth ? '' : 'calendar-date-cell--outside',
    key === todayKey() ? 'calendar-date-cell--today' : '',
    key === selectedDate ? 'calendar-date-cell--selected' : '',
  ]
    .join(' ')
    .trim()

  return (
    <div
      className={classes}
      role="button"
      tabIndex={0}
      onClick={() => setSelectedDate(key)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault() // 스페이스바의 기본 동작(페이지 스크롤) 방지
          setSelectedDate(key)
        }
      }}
    >
      <span className="calendar-date-cell__num">{date.getDate()}</span>
    </div>
  )
}

export default CalendarDateCell
