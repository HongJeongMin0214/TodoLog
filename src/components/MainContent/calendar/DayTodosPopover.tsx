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

  // 완료된 건 맨 아래로(그 안에서는 원래 순서 유지), 미완료 중에서는 중요한 게 위로.
  const sortedTodos = [...todos].sort((a, b) => { // todos를 ...으로 복사본 배열로 만든 뒤, sort(a, b)로 a,b를 비교해가며 순서 재배치. sort((a, b)는 양수면 무조건 b가a보다 앞, 음수면 b가 a보다 뒤
    if (a.done !== b.done) return a.done ? 1 : -1 // a,b의 완료 상태가 서로 다르면 a가 완료이면 1(양수이므로 b가 a보다 앞), 미완료이면 -1(음수이므로 b가 a보다 뒤)
    if (a.done) return 0 // 이제 완료된 항목끼리 비교할 차례가 오면, 0을 리턴하여 순서 바꾸지 않음
    return Number(!!b.important) - Number(!!a.important) // !!b: 불리언 값으로 바꿈. 이제 남은 건 둘 다 미완료된 항목들임. b(1) - a(0) = 1이면 b가 위로 올라감. 양수(=중요도)면 앞으로. 음수면 뒤로
  })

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
        {sortedTodos.map((t) => (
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
