import { useEffect, useRef } from 'react'
import type { Todo } from '../../../types/todo'
import './DayTodosPopover.css'

interface DayTodosPopoverProps {
  dateLabel: string // 예: "9/10 수"
  todos: Todo[] // 이미 날짜·카테고리로 필터링된 전체 목록
  colorFor: (categoryId: string) => string
  onClose: () => void
}

// "n개 더보기" 클릭 시 뜨는 팝오버.
function DayTodosPopover({ dateLabel, todos, colorFor, onClose }: DayTodosPopoverProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <div className="day-todos-popover" ref={ref}>
      <div className="day-todos-popover__header">{dateLabel}</div>
      <ul className="day-todos-popover__list">
        {todos.map((t) => (
          <li
            key={t.id}
            className={
              'day-todos-popover__item' + (t.done ? ' day-todos-popover__item--done' : '')
            }
            style={{ background: colorFor(t.categoryId) }}
          >
            {t.text}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default DayTodosPopover
