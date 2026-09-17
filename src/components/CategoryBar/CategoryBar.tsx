import { useState } from 'react'
import useTodoStore from '../../store/useTodoStore'
import useCategoryStore, { DEFAULT_CATEGORY_ID } from '../../store/useCategoryStore'
import useSelectionStore, { ALL_CATEGORIES } from '../../store/useSelectionStore'
import CategoryNav from '../TodoDrawer/CategoryNav'
import DeleteCategoryDialog from '../TodoDrawer/DeleteCategoryDialog'

// 카테고리 선택 바 + 카테고리 CRUD(추가/이름변경/색상/삭제 확인). 원래 TodoDrawer 안에만 있었지만,
// 캘린더 화면·드로어가 같은 카테고리 필터를 공유해야 해서 어디서든 독립적으로 쓸 수 있게 뽑아냄.
// (선택된 카테고리 자체는 이미 useSelectionStore라는 전역 상태라 어디서 렌더링해도 필터링 결과는 항상 같음)
function CategoryBar() {
  // 어떤 카테고리를 삭제할지 기억(pending)해야 함. DeleteCategoryDialog을 띄워 사용자의 선택을 기다려야 하기 때문
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null) // 삭제 확인 대기 중인 카테고리 id (null이면 대화상자 닫힘)

  const categories = useCategoryStore((s) => s.categories)
  const addCategory = useCategoryStore((s) => s.addCategory)
  const renameCategory = useCategoryStore((s) => s.renameCategory)
  const setCategoryColor = useCategoryStore((s) => s.setCategoryColor)
  const removeCategory = useCategoryStore((s) => s.removeCategory)

  const selectedCategoryId = useSelectionStore((s) => s.selectedCategoryId)
  const setSelectedCategoryId = useSelectionStore((s) => s.setSelectedCategoryId)

  const countTodosByCategory = useTodoStore((s) => s.countTodosByCategory)
  const deleteTodosByCategory = useTodoStore((s) => s.deleteTodosByCategory)
  const reassignTodosByCategory = useTodoStore((s) => s.reassignTodosByCategory)

  const pendingCategory = categories.find((c) => c.id === pendingDeleteId)

  // 카테고리 삭제 마무리: 카테고리 제거 + 선택 상태 정리 + 대화상자 닫기
  const finishDelete = (id: string) => {
    removeCategory(id)
    if (selectedCategoryId === id) setSelectedCategoryId(ALL_CATEGORIES)
    setPendingDeleteId(null) // 삭제 확인 대기 중인 카테고리 id를 null로 바꿔 대화상자 닫기
  }

  return (
    <>
      <CategoryNav
        categories={categories}
        selectedId={selectedCategoryId}
        onSelect={setSelectedCategoryId}
        onAddCategory={addCategory}
        onRenameCategory={renameCategory}
        onSetColor={setCategoryColor}
        onRequestDelete={setPendingDeleteId}
      />

      {pendingCategory && (
        <DeleteCategoryDialog
          categoryName={pendingCategory.name}
          todoCount={countTodosByCategory(pendingCategory.id)}
          onDeleteTodos={() => {
            deleteTodosByCategory(pendingCategory.id)
            finishDelete(pendingCategory.id)
          }}
          onMoveTodos={() => {
            reassignTodosByCategory(pendingCategory.id, DEFAULT_CATEGORY_ID)
            finishDelete(pendingCategory.id)
          }}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </>
  )
}

export default CategoryBar
