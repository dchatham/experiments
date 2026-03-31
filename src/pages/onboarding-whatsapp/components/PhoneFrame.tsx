import { type ReactNode } from 'react';

export const WA_BG = '#EFE7DC';
export const WA_GREEN = '#DCF8C6';
export const WA_TICK = '#53BDEB';
export const WA_TS_COLOR = '#8696A0';

export const WA_STYLES = `
@keyframes wa-bubble {
  from { opacity: 0; transform: scale(0.92) translateY(5px); }
  to   { opacity: 1; transform: none; }
}
@keyframes wa-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30%           { transform: translateY(-5px); opacity: 1; }
}
.wa-bubble { animation: wa-bubble 0.18s ease-out both; }
.wa-dot-1  { animation: wa-dot 1.1s ease-in-out 0s   infinite; }
.wa-dot-2  { animation: wa-dot 1.1s ease-in-out 0.18s infinite; }
.wa-dot-3  { animation: wa-dot 1.1s ease-in-out 0.36s infinite; }
.wa-chat-bg {
  background-color: ${WA_BG};
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' opacity='0.045'%3E%3Cg fill='none' stroke='%23603010' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='40' cy='40' r='14'/%3E%3Cpath d='M33 37l5 5 9-9'/%3E%3Cpath d='M120 20 q8-12 16 0 q8 12 0 22 L128 54z'/%3E%3Crect x='180' y='25' width='50' height='38' rx='8'/%3E%3Cpath d='M193 63l-12 12'/%3E%3Ccircle cx='205' cy='44' r='4'/%3E%3Ccircle cx='220' cy='44' r='4'/%3E%3Cpath d='M30 120 q0-16 18-16h50q18 0 18 16v20q0 16-18 16H58l-12 12v-12h-2q-14 0-14-16z'/%3E%3Ccircle cx='210' cy='130' r='22'/%3E%3Cpath d='M200 125 q10-8 20 0'/%3E%3Ccircle cx='204' cy='120' r='3'/%3E%3Ccircle cx='216' cy='120' r='3'/%3E%3Cpath d='M60 210 l8-14 8 14z M72 196l8 14 8-14'/%3E%3Ccircle cx='160' cy='210' r='18'/%3E%3Cpath d='M151 210 h18 M160 201 v18'/%3E%3C/g%3E%3C/svg%3E");
}
`;

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{WA_STYLES}</style>
      <div
        className="relative mx-auto flex flex-col overflow-hidden shadow-2xl"
        style={{ width: 360, height: 700, borderRadius: 42, border: '8px solid #1a1a1a', background: '#1a1a1a' }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20" style={{ width: 96, height: 26, background: '#1a1a1a', borderRadius: '0 0 18px 18px' }} />

        {/* iOS status bar */}
        <div className="flex items-center justify-between px-6 shrink-0 bg-white" style={{ height: 44, paddingTop: 4 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>9:41</span>
          <div className="flex items-center gap-1">
            {/* Signal */}
            <svg width="16" height="12" viewBox="0 0 16 12"><rect x="0" y="8" width="3" height="4" rx="0.5" fill="#000" /><rect x="4.5" y="5" width="3" height="7" rx="0.5" fill="#000" /><rect x="9" y="2" width="3" height="10" rx="0.5" fill="#000" /><rect x="13.5" y="0" width="2.5" height="12" rx="0.5" fill="#000" opacity="0.25" /></svg>
            {/* Wifi */}
            <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 10.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" fill="#000" /><path d="M4.5 8.5C5.5 7 6.7 6.2 8 6.2s2.5.8 3.5 2.3" stroke="#000" strokeWidth="1.3" fill="none" /><path d="M1.5 5.5C3.5 3 5.6 1.7 8 1.7s4.5 1.3 6.5 3.8" stroke="#000" strokeWidth="1.3" fill="none" /></svg>
            {/* Battery */}
            <svg width="26" height="12" viewBox="0 0 26 12"><rect x="0.5" y="0.5" width="22" height="11" rx="2" stroke="#000" strokeWidth="1" fill="none" /><rect x="23" y="3.5" width="2" height="5" rx="1" fill="#000" opacity="0.3" /><rect x="2" y="2" width="18" height="8" rx="1" fill="#000" /></svg>
          </div>
        </div>

        {/* WhatsApp header */}
        <div className="flex items-center gap-2 px-3 shrink-0 bg-white border-b border-gray-100" style={{ height: 48 }}>
          {/* Back arrow */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0088cc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-white text-[10px] font-bold shrink-0">C</div>
          {/* Name */}
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-semibold text-gray-900 truncate">Candosa</span>
            <span className="text-[10px] text-gray-500 truncate">tap here for contact info</span>
          </div>
          {/* Icons */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0088cc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0088cc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.81.36 1.6.68 2.35a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.75.32 1.54.55 2.35.68A2 2 0 0122 16.92z" /></svg>
        </div>

        {/* Chat area — children go here */}
        {children}
      </div>
    </>
  );
}
