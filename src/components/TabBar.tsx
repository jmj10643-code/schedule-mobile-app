import type { TabKey } from "@/lib/types";

function HomeIcon({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <path
        d="M4 11L12 4l8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1v-8z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ListIcon({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <line x1="4" y1="6" x2="20" y2="6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <line x1="4" y1="18" x2="20" y2="18" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}

function CompletedIcon({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth={1.8} />
      <path d="M8.2 12.3l2.5 2.5 5-5.2" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke={color} strokeWidth={1.8} />
      <line x1="15.3" y1="15.3" x2="20" y2="20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}

const ACTIVE = "#2563EB";
const INACTIVE = "#A0A0A5";

export default function TabBar({ tab, onChange }: { tab: TabKey; onChange: (t: TabKey) => void }) {
  const items: { key: TabKey; label: string; Icon: (p: { color: string }) => React.JSX.Element }[] = [
    { key: "home", label: "홈", Icon: HomeIcon },
    { key: "list", label: "일정", Icon: ListIcon },
    { key: "completed", label: "완료함", Icon: CompletedIcon },
    { key: "search", label: "검색", Icon: SearchIcon },
  ];
  return (
    <div
      style={{
        display: "flex",
        borderTop: "1px solid rgba(0,0,0,0.08)",
        background: "rgba(249,249,251,0.96)",
        padding: "8px 0 20px",
        flexShrink: 0,
      }}
    >
      {items.map(({ key, label, Icon }) => {
        const active = tab === key;
        const color = active ? ACTIVE : INACTIVE;
        return (
          <div
            key={key}
            onClick={() => onChange(key)}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              minHeight: 44,
              cursor: "pointer",
            }}
          >
            <Icon color={color} />
            <span style={{ fontSize: 10.5, fontWeight: 600, color }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
