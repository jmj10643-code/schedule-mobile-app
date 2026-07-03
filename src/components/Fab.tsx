export default function Fab({ onClick }: { onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        position: "absolute",
        right: 20,
        bottom: 96,
        zIndex: 30,
        width: 56,
        height: 56,
        borderRadius: 28,
        background: "#2563EB",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 6px 16px rgba(37,99,235,0.4)",
        cursor: "pointer",
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24">
        <line x1="12" y1="5" x2="12" y2="19" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        <line x1="5" y1="12" x2="19" y2="12" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      </svg>
    </div>
  );
}
