import { toDateKey, todayKey } from '../../../lib/date'
import useSelectionStore, { ALL_CATEGORIES } from '../../../store/useSelectionStore'
import useTodoStore from '../../../store/useTodoStore'
import useCategoryStore, { DEFAULT_CATEGORY_COLOR } from '../../../store/useCategoryStore'

interface CalendarDateCellProps {
  date: Date
  inMonth: boolean // 이번 달 날짜인지 (앞뒤 달 칸은 흐리게)
}

const MAX_VISIBLE_TODOS = 3

function CalendarDateCell({ date, inMonth }: CalendarDateCellProps) {
  const key = toDateKey(date)
  const selectedDate = useSelectionStore((s) => s.selectedDate)
  const setSelectedDate = useSelectionStore((s) => s.setSelectedDate)
  const selectedCategoryId = useSelectionStore((s) => s.selectedCategoryId) // 카테고리 nav에서 고른 카테고리
  const todosByDate = useTodoStore((s) => s.todosByDate)
  const categories = useCategoryStore((s) => s.categories)

  // 이 날짜의 할 일 중, 카테고리 nav에서 선택한 카테고리에 해당하는 것만 (전체면 다 보여줌)
  const todos = todosByDate[key] ?? []
  const visibleTodos =
    selectedCategoryId === ALL_CATEGORIES
      ? todos
      : todos.filter((t) => t.categoryId === selectedCategoryId)

  // 카테고리가 삭제됐을 수도 있으니 못 찾으면 기본색으로
  const colorFor = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color ?? DEFAULT_CATEGORY_COLOR

  const shownTodos = visibleTodos.slice(0, MAX_VISIBLE_TODOS)
  const overflowCount = visibleTodos.length - shownTodos.length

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

      <ul className="calendar-date-cell__todos">
        {shownTodos.map((t) => (
          <li
            key={t.id}
            className="calendar-date-cell__todo"
            style={{ background: colorFor(t.categoryId) }}
          >
            {t.text}
          </li>
        ))}
      </ul>

      {/* 더보기 버튼: 셀 클릭(날짜 선택)과 겹치지 않게 stopPropagation. 팝오버 열기는 다음 단계 */}
      {overflowCount > 0 && (
        <button
          type="button"
          className="calendar-date-cell__more"
          onClick={(e) => e.stopPropagation()}
        >
          {overflowCount}개 더보기
        </button>
      )}
    </div>
  )
}

export default CalendarDateCell
