import { useState } from 'react'
import { toDateKey, todayKey, formatShortDate } from '../../../lib/date'
import useSelectionStore, { ALL_CATEGORIES } from '../../../store/useSelectionStore'
import useTodoStore from '../../../store/useTodoStore'
import useCategoryStore, { DEFAULT_CATEGORY_COLOR } from '../../../store/useCategoryStore'
import DayTodosPopover from './DayTodosPopover'

interface CalendarDateCellProps {
  date: Date
  inMonth: boolean // 이번 달 날짜인지 (앞뒤 달 칸은 흐리게)
}

const MAX_VISIBLE_TODOS = 3
const POPOVER_WIDTH = 220 // DayTodosPopover.css의 width와 맞춤 (화면 밖으로 안 나가게 clamp할 때 씀)
const POPOVER_MAX_HEIGHT = 280 // 위/아래 중 어느 쪽에 펼지 정할 때 씀

// 팝오버가 화면 밖으로 안 나가도록: 트리거(더보기 버튼) 기준 위치를 계산
function popoverPositionFor(triggerRect: DOMRect) {
  const left = Math.max(8, Math.min(triggerRect.left, window.innerWidth - POPOVER_WIDTH - 8))
  const spaceBelow = window.innerHeight - triggerRect.bottom
  // 아래로 펼 공간이 부족하고 위로 펼 공간이 더 넓으면 위로 펼침
  if (spaceBelow < POPOVER_MAX_HEIGHT && triggerRect.top > spaceBelow) {
    return { left, bottom: window.innerHeight - triggerRect.top + 4 }
  }
  return { left, top: triggerRect.bottom + 4 }
}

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

  // 카테고리가 삭제됐을 수도 있으니 못 찾으면 기본색으로. 30% 정도로 옅게 섞어서(color-mix) 배경에
  // 반투명하게 깔고, 글자는 var(--text-h)(라이트=검정/다크=흰색)로 둬서 어떤 카테고리 색이든 잘 읽히게 함
  const colorFor = (categoryId: string) => {
    const base = categories.find((c) => c.id === categoryId)?.color ?? DEFAULT_CATEGORY_COLOR
    return `color-mix(in srgb, ${base} 30%, transparent)` // color-mix(색상공간, 색상1 비율, 색상2 비율)
  }

  const shownTodos = visibleTodos.slice(0, MAX_VISIBLE_TODOS)
  const overflowCount = visibleTodos.length - shownTodos.length

  // 더보기 팝오버 위치 (null이면 닫힘). left + (top 또는 bottom)
  const [morePos, setMorePos] = useState<{ left: number; top?: number; bottom?: number } | null>(
    null,
  )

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

      {/* 더보기 버튼: 셀 클릭(날짜 선택)과 겹치지 않게 stopPropagation */}
      {overflowCount > 0 && (
        <button
          type="button"
          className="calendar-date-cell__more"
          onClick={(e) => {
            e.stopPropagation()
            setMorePos(popoverPositionFor(e.currentTarget.getBoundingClientRect()))
          }}
        >
          {overflowCount}개 더보기
        </button>
      )}

      {morePos && (
        <div
          // overflow:hidden인 셀·그리드 밖으로 나가야 해서 position:fixed로 뷰포트 기준 배치
          style={{ position: 'fixed', left: morePos.left, top: morePos.top, bottom: morePos.bottom, zIndex: 30 }}
          onClick={(e) => e.stopPropagation()} // 팝오버 클릭이 셀의 onClick(날짜 선택)까지 안 가도록
        >
          <DayTodosPopover
            dateLabel={formatShortDate(key)}
            todos={visibleTodos}
            colorFor={colorFor}
            onClose={() => setMorePos(null)}
          />
        </div>
      )}
    </div>
  )
}

export default CalendarDateCell
