export default function ConfirmActionSheet({
  title,
  description,
  warning,
  cancelLabel,
  confirmLabel,
  confirmColor,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  warning?: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmColor: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <>
      <div onClick={onCancel} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 50 }} />
      <div
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 26,
          zIndex: 51,
          background: "#fff",
          borderRadius: 20,
          padding: "22px 20px",
          boxShadow: "0 -6px 24px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1C1C1E", marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 13, color: "#8A8A8E", lineHeight: 1.5, marginBottom: 16 }}>
          {description}
          {warning && (
            <>
              <br />
              <span style={{ color: "#EF4444", fontWeight: 700 }}>{warning}</span>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div
            onClick={onCancel}
            style={{
              flex: 1,
              background: "#F0F0F2",
              color: "#1C1C1E",
              textAlign: "center",
              padding: "13px 0",
              borderRadius: 14,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {cancelLabel}
          </div>
          <div
            onClick={onConfirm}
            style={{
              flex: 1,
              background: confirmColor,
              color: "#fff",
              textAlign: "center",
              padding: "13px 0",
              borderRadius: 14,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {confirmLabel}
          </div>
        </div>
      </div>
    </>
  );
}
