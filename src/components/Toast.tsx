export default function Toast({
  message,
  hasUndo,
  onUndo,
}: {
  message: string;
  hasUndo: boolean;
  onUndo: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 96,
        zIndex: 60,
        background: "#1C1C1E",
        color: "#fff",
        borderRadius: 14,
        padding: "13px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
      }}
    >
      <span style={{ fontSize: 13.5, fontWeight: 600 }}>{message}</span>
      {hasUndo && (
        <span onClick={onUndo} style={{ fontSize: 13.5, fontWeight: 800, color: "#5EA1FF", flexShrink: 0, cursor: "pointer" }}>
          실행취소
        </span>
      )}
    </div>
  );
}
