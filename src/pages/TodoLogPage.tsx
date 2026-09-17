import ActivityBar from '../components/ActivityBar/ActivityBar'
import TodoDrawer from '../components/TodoDrawer/TodoDrawer'
import MainContent from '../components/MainContent/MainContent'
import useUiStore from '../store/useUiStore'
import './TodoLogPage.css'

function TodoLogPage() {
  // 드로어 열림·메인 뷰는 캘린더 화면·카테고리 바에서도 읽으므로 store에서 가져온다
  const isTodoDrawerOpen = useUiStore((s) => s.isTodoDrawerOpen)
  const mainView = useUiStore((s) => s.mainView)
  const toggleTodoDrawer = useUiStore((s) => s.toggleTodoDrawer)
  const setMainView = useUiStore((s) => s.setMainView)

  return (
    <div className="todo-log-page">
      <ActivityBar
        isTodoDrawerOpen={isTodoDrawerOpen}
        mainView={mainView}
        onToggleTodoDrawer={toggleTodoDrawer}
        onSelectMainView={setMainView}
      />
      {/* 화면 최상단 공용 카테고리 바 자리(아직 안 씀 — 다음 단계에서 조건부로 채워짐) */}
      <div className="todo-log-page__content">
        <div className="todo-log-page__body">
          <TodoDrawer isOpen={isTodoDrawerOpen} />
          <MainContent mode={mainView} />
        </div>
      </div>
    </div>
  )
}

export default TodoLogPage
