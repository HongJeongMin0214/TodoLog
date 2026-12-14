import ActivityBar from '../components/ActivityBar/ActivityBar'
import TodoDrawer from '../components/TodoDrawer/TodoDrawer'
import MainContent from '../components/MainContent/MainContent'
import CategoryBar from '../components/CategoryBar/CategoryBar'
import useUiStore from '../store/useUiStore'
import './TodoLogPage.css'

function TodoLogPage() {
  // 드로어 열림·메인 뷰는 캘린더 화면·카테고리 바에서도 읽으므로 store에서 가져온다
  // Zustand 스토어에서 상태를 구독 중(가져다 쓰고 있음). 
  // 따라서 TodoLogPage가 구독하고 있는 상태가 바뀌면, 리액트가 이를 감지하고 함수 전체를 다시 실행(리렌더링)함.
  const isTodoDrawerOpen = useUiStore((s) => s.isTodoDrawerOpen)
  const mainView = useUiStore((s) => s.mainView)
  const toggleTodoDrawer = useUiStore((s) => s.toggleTodoDrawer)
  const setMainView = useUiStore((s) => s.setMainView)

  // 캘린더 화면은 드로어가 열려있든 닫혀있든 화면 최상단 공용 바 하나로 (드로어+캘린더가 필터를 공유)
  const showSharedCategoryBar = mainView === 'calendar'
  // 메모 화면은 공용 바가 없으니, 드로어가 열려있을 때만 드로어 자신의 상단에 바를 둠
  const showDrawerCategoryBar = mainView === 'memo' && isTodoDrawerOpen

  return (
    <div className="todo-log-page">
      <ActivityBar
        isTodoDrawerOpen={isTodoDrawerOpen}
        mainView={mainView}
        onToggleTodoDrawer={toggleTodoDrawer}
        onSelectMainView={setMainView}
      />
      <div className="todo-log-page__content">
        {showSharedCategoryBar && (
          <div className="todo-log-page__category-bar">
            <CategoryBar />
          </div>
        )}
        <div className="todo-log-page__body">
          <TodoDrawer isOpen={isTodoDrawerOpen} showCategoryBar={showDrawerCategoryBar} />
          <MainContent mode={mainView} />
        </div>
      </div>
    </div>
  )
}

export default TodoLogPage
