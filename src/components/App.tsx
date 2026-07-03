"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AddSheetState,
  CompletedItem,
  ConfirmDeleteState,
  ConfirmReopenState,
  EventItem,
  SheetState,
  StatusFilter,
  SwipeDir,
  TabKey,
  ToastState,
  WbsStep,
} from "@/lib/types";
import { TODAY } from "@/lib/constants";
import {
  completeEvent as apiComplete,
  createEvent as apiCreateEvent,
  deleteEvent as apiDelete,
  placeNow as apiPlaceNow,
  reopenEvent as apiReopen,
  restoreEvent as apiRestore,
  fetchBoard,
  fetchCompleted,
  fetchSearch,
  patchEvent,
  wbsConfirm,
  wbsDraft,
  type SearchResultEntry,
} from "@/lib/api";
import TabBar from "./TabBar";
import HomeTab from "./HomeTab";
import ListTab, { type ListTypeFilter } from "./ListTab";
import CompletedTab from "./CompletedTab";
import SearchTab from "./SearchTab";
import DetailSheet from "./DetailSheet";
import AddSheet from "./AddSheet";
import Fab from "./Fab";
import ConfirmActionSheet from "./ConfirmActionSheet";
import Toast from "./Toast";

const SLOT_COUNT = 16;

export default function App() {
  const [tab, setTab] = useState<TabKey>("home");
  const [slots, setSlots] = useState<(string | null)[]>(new Array(SLOT_COUNT).fill(null));
  const [eventsById, setEventsById] = useState<Record<string, EventItem>>({});
  const [backlog, setBacklog] = useState<EventItem[]>([]);
  const [completed, setCompleted] = useState<CompletedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [listTypeFilter, setListTypeFilter] = useState<ListTypeFilter>("all");
  const [addSheet, setAddSheet] = useState<AddSheetState | null>(null);

  const [swipeId, setSwipeId] = useState<string | null>(null);
  const [swipeDir, setSwipeDir] = useState<SwipeDir>("none");

  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(null);
  const [confirmReopen, setConfirmReopen] = useState<ConfirmReopenState | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [searchQuery, setSearchQueryState] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [searchStatusFilter, setSearchStatusFilter] = useState<StatusFilter>("all");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<SearchResultEntry[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const downXRef = useRef(0);
  const downKeyRef = useRef<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function resetSwipe() {
    setSwipeId(null);
    setSwipeDir("none");
  }

  function showToast(message: string, undo?: () => void) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), undo ? 5000 : 2600);
    setToast({ message, undo: undo || null });
  }

  async function loadBoard() {
    const [board, completedList] = await Promise.all([fetchBoard(), fetchCompleted()]);
    setSlots(board.slots);
    setEventsById(board.eventsById);
    setBacklog(board.backlog);
    setCompleted(completedList);
  }

  useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        await loadBoard();
      } catch {
        if (!ignore) setLoadError("일정을 불러오지 못했습니다. 아래로 당겨서 새로고침하세요");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    run();
    return () => {
      ignore = true;
    };
  }, []);

  function refreshFromError(action: () => Promise<void>) {
    action().catch(() => showToast("작업을 처리하지 못했습니다. 다시 시도해주세요"));
  }

  // ---- swipe ----
  function onCardPointerDown(key: string, e: React.PointerEvent) {
    downXRef.current = e.clientX;
    downKeyRef.current = key;
  }
  function onCardPointerUp(key: string, allowRight: boolean, onTap: () => void, e: React.PointerEvent) {
    if (downKeyRef.current !== key) return;
    const delta = e.clientX - downXRef.current;
    if (delta <= -40) {
      setSwipeId(key);
      setSwipeDir("left");
    } else if (allowRight && delta >= 40) {
      setSwipeId(key);
      setSwipeDir("right");
    } else if (Math.abs(delta) < 10) {
      if (swipeId === key && swipeDir !== "none") {
        resetSwipe();
      } else {
        onTap();
      }
    } else {
      resetSwipe();
    }
  }

  // ---- home block actions ----
  function openDetailFromBlock(eventId: string) {
    const ev = eventsById[eventId];
    if (!ev) return;
    resetSwipe();
    setSheet({
      source: "home",
      eventId,
      title: ev.title,
      assignee: ev.assignee,
      deadline: ev.deadline,
      priority: ev.priority,
      memo: ev.memo || "",
      recurring: !!ev.recurring,
      scope: "this",
    });
  }
  function requestDelete(eventId: string) {
    const ev = eventsById[eventId];
    if (!ev) return;
    resetSwipe();
    setConfirmDelete({ eventId, title: ev.title, hasDeps: !!ev.hasDeps });
  }
  function cancelDelete() {
    setConfirmDelete(null);
  }
  function confirmDeleteNow() {
    if (!confirmDelete) return;
    const { eventId } = confirmDelete;
    setConfirmDelete(null);
    refreshFromError(async () => {
      const { filledId } = await apiDelete(eventId);
      const board = await fetchBoard();
      setSlots(board.slots);
      setEventsById(board.eventsById);
      showToast("삭제됨 · 일정이 취소되었습니다", () => {
        refreshFromError(async () => {
          await apiRestore(eventId, filledId);
          await loadBoard();
          setToast(null);
        });
      });
    });
  }
  function completeEvent(eventId: string) {
    resetSwipe();
    setSheet(null);
    refreshFromError(async () => {
      await apiComplete(eventId);
      await loadBoard();
      showToast("완료 처리되었습니다");
    });
  }

  // ---- completed tab actions ----
  function requestReopen(eventId: string) {
    const item = completed.find((c) => c.id === eventId);
    if (!item) return;
    resetSwipe();
    setConfirmReopen({ eventId, title: item.title });
  }
  function cancelReopen() {
    setConfirmReopen(null);
  }
  function confirmReopenNow() {
    if (!confirmReopen) return;
    const { eventId } = confirmReopen;
    setConfirmReopen(null);
    setSheet(null);
    refreshFromError(async () => {
      const { wentToBacklog } = await apiReopen(eventId);
      await loadBoard();
      showToast(wentToBacklog ? "완료가 취소되었습니다 · 빈 블록이 없어 대기열로 이동했습니다" : "완료가 취소되었습니다");
    });
  }

  // ---- sheet ----
  function closeSheet() {
    setSheet(null);
  }
  function setSheetField<K extends keyof SheetState>(key: K, value: SheetState[K]) {
    setSheet((s) => (s ? { ...s, [key]: value } : s));
  }
  function saveSheet() {
    if (!sheet) return;
    const { eventId, title, assignee, deadline, priority, memo } = sheet;
    setSheet(null);
    refreshFromError(async () => {
      await patchEvent(eventId, { title, assignee, deadline, priority, memo });
      await loadBoard();
      showToast("저장되었습니다 · 배치가 재계산되었습니다");
    });
  }
  function saveSheetMemoOnly() {
    if (!sheet) return;
    const { eventId, memo } = sheet;
    setSheet(null);
    refreshFromError(async () => {
      await patchEvent(eventId, { memo });
      await loadBoard();
      showToast("메모가 저장되었습니다");
    });
  }
  function completeFromSheet() {
    if (!sheet) return;
    completeEvent(sheet.eventId);
  }
  function reopenFromSheet() {
    if (!sheet) return;
    const { eventId, title } = sheet;
    setSheet(null);
    setConfirmReopen({ eventId, title });
  }
  function openDetailFromCompleted(eventId: string) {
    const item = completed.find((c) => c.id === eventId);
    if (!item) return;
    resetSwipe();
    setSheet({
      source: "completed",
      eventId,
      title: item.title,
      assignee: item.assignee,
      deadline: "",
      priority: "medium",
      memo: item.memo || "",
      recurring: false,
      scope: "this",
    });
  }
  function openDetailFromSearch(res: SearchResultEntry) {
    if (res.status === "active") openDetailFromBlock(res.id);
    else openDetailFromCompleted(res.id);
  }
  function openDetailFromBacklog(eventId: string) {
    const item = backlog.find((b) => b.id === eventId);
    if (!item) return;
    resetSwipe();
    setSheet({
      source: "backlog",
      eventId,
      title: item.title,
      assignee: item.assignee,
      deadline: item.deadline,
      priority: item.priority,
      memo: item.memo || "",
      recurring: !!item.recurring,
      scope: "this",
    });
  }
  function placeNowFromSheet() {
    if (!sheet) return;
    const { eventId } = sheet;
    setSheet(null);
    refreshFromError(async () => {
      const { placed } = await apiPlaceNow(eventId);
      await loadBoard();
      showToast(placed ? "오늘 일정에 배치되었습니다" : "오늘은 빈 블록이 없습니다");
    });
  }

  // ---- search ----
  function runSearch(q: string, statusFilter: StatusFilter) {
    setSearchLoading(true);
    fetchSearch(q, statusFilter)
      .then(setSearchResults)
      .catch(() => showToast("검색에 실패했습니다"))
      .finally(() => setSearchLoading(false));
  }
  function onSearchInput(value: string) {
    setSearchQueryState(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setSearchDebounced(value);
      const q = value.trim();
      if (q) {
        setRecentSearches((prev) => [q, ...prev.filter((x) => x !== q)].slice(0, 5));
        runSearch(q, searchStatusFilter);
      } else {
        setSearchResults([]);
      }
    }, 300);
  }
  function setSearchQuery(q: string) {
    setSearchQueryState(q);
    setSearchDebounced(q);
    if (q.trim()) runSearch(q, searchStatusFilter);
    else setSearchResults([]);
  }
  function onStatusFilterChange(f: StatusFilter) {
    setSearchStatusFilter(f);
    if (searchDebounced.trim()) runSearch(searchDebounced, f);
  }

  function goTab(t: TabKey) {
    setTab(t);
    resetSwipe();
  }

  // ---- add new schedule / project WBS ----
  function openAddSheet() {
    setAddSheet({
      type: "adhoc",
      title: "",
      assignee: "",
      deadline: TODAY,
      priority: "medium",
      memo: "",
      recurrence: "monthly",
      goal: "",
      projectTemplate: "reorg",
      wbsSteps: null,
      aiLoading: false,
    });
  }
  function closeAddSheet() {
    setAddSheet(null);
  }
  function setAddField<K extends keyof AddSheetState>(key: K, value: AddSheetState[K]) {
    setAddSheet((s) => (s ? { ...s, [key]: value } : s));
  }
  function generateWbs() {
    if (!addSheet) return;
    if (!addSheet.title.trim() || !addSheet.deadline) {
      showToast("프로젝트명과 최종기한을 입력해 주세요");
      return;
    }
    setAddSheet((s) => (s ? { ...s, aiLoading: true } : s));
    wbsDraft(addSheet.projectTemplate, addSheet.deadline)
      .then((steps) => setAddSheet((s) => (s ? { ...s, aiLoading: false, wbsSteps: steps } : s)))
      .catch(() => {
        showToast("AI 분해 생성에 실패했습니다");
        setAddSheet((s) => (s ? { ...s, aiLoading: false } : s));
      });
  }
  function setWbsStepField(idx: number, key: keyof WbsStep, value: string) {
    setAddSheet((s) =>
      s && s.wbsSteps ? { ...s, wbsSteps: s.wbsSteps.map((w, i) => (i === idx ? { ...w, [key]: value } : w)) } : s
    );
  }
  function removeWbsStep(idx: number) {
    setAddSheet((s) => (s && s.wbsSteps ? { ...s, wbsSteps: s.wbsSteps.filter((_, i) => i !== idx) } : s));
  }
  function addWbsStepRow() {
    setAddSheet((s) =>
      s && s.wbsSteps ? { ...s, wbsSteps: [...s.wbsSteps, { title: "새 단계", deadline: s.deadline }] } : s
    );
  }
  function submitAddSheet() {
    if (!addSheet) return;
    if (!addSheet.title.trim()) {
      showToast("제목을 입력해 주세요");
      return;
    }
    const a = addSheet;
    setAddSheet(null);
    refreshFromError(async () => {
      const { placedToday } = await apiCreateEvent({
        type: a.type,
        title: a.title.trim(),
        assignee: a.assignee.trim(),
        deadline: a.deadline,
        priority: a.priority,
        memo: a.memo,
      });
      await loadBoard();
      showToast(placedToday ? "일정이 등록되어 오늘 일정에 배치되었습니다" : "일정이 등록되었습니다 · 오늘은 빈 블록이 없어 대기열로 이동했습니다");
    });
  }
  function confirmWbsRegisterHandler() {
    if (!addSheet || !addSheet.wbsSteps) return;
    const a = addSheet;
    setAddSheet(null);
    refreshFromError(async () => {
      const { total } = await wbsConfirm({
        title: a.title.trim(),
        goal: a.goal,
        assignee: a.assignee.trim(),
        steps: a.wbsSteps!,
      });
      await loadBoard();
      showToast(`${total}개 단계가 일정에 등록되었습니다`);
    });
  }
  function submitAddSheetDispatch() {
    if (!addSheet) return;
    if (addSheet.type === "project") confirmWbsRegisterHandler();
    else submitAddSheet();
  }

  const isHome = tab === "home";
  const isList = tab === "list";
  const isCompleted = tab === "completed";
  const isSearch = tab === "search";
  const todayEvents = slots.reduce<EventItem[]>((acc, id) => {
    if (id && !acc.some((e) => e.id === id)) acc.push(eventsById[id]);
    return acc;
  }, []);

  const filledCount = slots.filter(Boolean).length;

  return (
    <div
      style={{
        width: "100%",
        height: "100dvh",
        background: "#F2F2F7",
        fontFamily: "'Apple SD Gothic Neo','Pretendard',-apple-system,'Malgun Gothic',sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 430,
          margin: "0 auto",
          height: "100%",
          background: "#F2F2F7",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {isHome && (
          <div style={{ padding: "20px 20px 12px", flexShrink: 0 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1C1C1E", letterSpacing: -0.3 }}>오늘 일정</div>
            <div style={{ fontSize: 13, color: "#8A8A8E", marginTop: 3 }}>
              07월 03일 (금) · 오늘 · 채움 {filledCount}/{SLOT_COUNT} 블록
            </div>
          </div>
        )}
        {isList && (
          <div style={{ padding: "20px 20px 10px", flexShrink: 0 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1C1C1E", letterSpacing: -0.3 }}>전체 일정</div>
            <div style={{ fontSize: 13, color: "#8A8A8E", marginTop: 3 }}>진행 중인 모든 일정을 한눈에 확인하세요</div>
          </div>
        )}
        {isCompleted && (
          <div style={{ padding: "20px 20px 12px", flexShrink: 0 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1C1C1E", letterSpacing: -0.3 }}>완료함</div>
            <div style={{ fontSize: 13, color: "#8A8A8E", marginTop: 3 }}>완료 처리된 일정을 날짜별로 확인하세요</div>
          </div>
        )}
        {isSearch && (
          <div style={{ padding: "20px 20px 10px", flexShrink: 0 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1C1C1E", letterSpacing: -0.3, marginBottom: 10 }}>
              통합 검색
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#E4E4E9",
                borderRadius: 12,
                padding: "10px 12px",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
                <circle cx="7" cy="7" r="5.5" fill="none" stroke="#8A8A8E" strokeWidth={1.6} />
                <line x1="11.2" y1="11.2" x2="15" y2="15" stroke="#8A8A8E" strokeWidth={1.6} strokeLinecap="round" />
              </svg>
              <input
                value={searchQuery}
                onChange={(e) => onSearchInput(e.target.value)}
                placeholder="제목·담당자·메모 검색"
                style={{
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  flex: 1,
                  fontSize: 15,
                  color: "#1C1C1E",
                  fontFamily: "inherit",
                  minHeight: 24,
                }}
              />
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflow: "auto", WebkitOverflowScrolling: "touch", paddingBottom: 16 }}>
          {loading && (
            <div style={{ padding: "80px 32px", textAlign: "center", color: "#B0B0B5", fontSize: 14 }}>불러오는 중…</div>
          )}
          {!loading && loadError && (
            <div style={{ padding: "80px 32px", textAlign: "center", color: "#EF4444", fontSize: 13.5, lineHeight: 1.6 }}>
              {loadError}
            </div>
          )}
          {!loading && !loadError && isHome && (
            <HomeTab
              slots={slots}
              eventsById={eventsById}
              swipeId={swipeId}
              swipeDir={swipeDir}
              onCardPointerDown={onCardPointerDown}
              onCardPointerUp={onCardPointerUp}
              onEdit={(eventId) => openDetailFromBlock(eventId)}
              onDeleteRequest={(eventId) => requestDelete(eventId)}
              onComplete={(eventId) => completeEvent(eventId)}
            />
          )}
          {!loading && !loadError && isList && (
            <ListTab
              todayEvents={todayEvents}
              backlog={backlog}
              typeFilter={listTypeFilter}
              onTypeFilterChange={setListTypeFilter}
              onTapToday={openDetailFromBlock}
              onTapBacklog={openDetailFromBacklog}
            />
          )}
          {!loading && !loadError && isCompleted && (
            <CompletedTab
              completed={completed}
              swipeId={swipeId}
              swipeDir={swipeDir}
              onCardPointerDown={onCardPointerDown}
              onCardPointerUp={onCardPointerUp}
              onOpenDetail={openDetailFromCompleted}
              onReopenRequest={requestReopen}
            />
          )}
          {isSearch && (
            <SearchTab
              searchDebounced={searchDebounced}
              statusFilter={searchStatusFilter}
              onStatusFilterChange={onStatusFilterChange}
              recentSearches={recentSearches}
              onRecentSearchTap={setSearchQuery}
              results={searchLoading ? [] : searchResults}
              onResultTap={openDetailFromSearch}
            />
          )}
        </div>

        {(isHome || isList) && !loading && !loadError && <Fab onClick={openAddSheet} />}

        <TabBar tab={tab} onChange={goTab} />

        {sheet && (
          <DetailSheet
            sheet={sheet}
            onClose={closeSheet}
            onFieldChange={setSheetField}
            onSave={saveSheet}
            onSaveMemoOnly={saveSheetMemoOnly}
            onComplete={completeFromSheet}
            onReopen={reopenFromSheet}
            onPlaceNow={placeNowFromSheet}
          />
        )}

        {addSheet && (
          <AddSheet
            state={addSheet}
            onClose={closeAddSheet}
            onFieldChange={setAddField}
            onGenerateWbs={generateWbs}
            onWbsStepChange={setWbsStepField}
            onWbsStepRemove={removeWbsStep}
            onWbsStepAdd={addWbsStepRow}
            onSubmit={submitAddSheetDispatch}
          />
        )}

        {confirmDelete && (
          <ConfirmActionSheet
            title={`'${confirmDelete.title}' 일정을 삭제할까요?`}
            description="삭제 후 5초간 실행취소할 수 있습니다."
            warning={confirmDelete.hasDeps ? "⚠ 하위 종속 항목도 함께 삭제됩니다." : undefined}
            cancelLabel="취소"
            confirmLabel="삭제"
            confirmColor="#EF4444"
            onCancel={cancelDelete}
            onConfirm={confirmDeleteNow}
          />
        )}

        {confirmReopen && (
          <ConfirmActionSheet
            title={`'${confirmReopen.title}' 완료를 취소할까요?`}
            description="원래 배치 슬롯으로 되돌아가며, 일정이 다시 계산됩니다."
            cancelLabel="취소"
            confirmLabel="완료 취소"
            confirmColor="#F59E0B"
            onCancel={cancelReopen}
            onConfirm={confirmReopenNow}
          />
        )}

        {toast && (
          <Toast
            message={toast.message}
            hasUndo={!!toast.undo}
            onUndo={() => {
              if (toast.undo) toast.undo();
            }}
          />
        )}
      </div>
    </div>
  );
}
