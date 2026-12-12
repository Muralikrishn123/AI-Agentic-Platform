import { IS_DEMO } from './setup';

export default function DemoBadge() {
  if (!IS_DEMO) return null;
  return (
    <a
      href="https://github.com/Muralikrishn123/AI-Agentic-Platform"
      target="_blank"
      rel="noreferrer"
      title="This is a UI demo with sample data. The real backend runs FastAPI + Gemini + MongoDB."
      style={{
        position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 14, zIndex: 9999,
        padding: '7px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600,
        background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b',
        border: '1px solid rgba(245, 158, 11, 0.45)', textDecoration: 'none',
        backdropFilter: 'blur(6px)',
      }}
    >
      Demo mode · sample data · view source ↗
    </a>
  );
}
