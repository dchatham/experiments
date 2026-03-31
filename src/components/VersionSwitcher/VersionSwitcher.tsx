import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Layers, ChevronDown, Check } from 'lucide-react';
import { pageVersions, SECTION_ORDER, SECTION_CONFIG } from '../../config/pageVersions';
import { cn } from '../../utils/cn';

export const VersionSwitcher: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const current = pageVersions.find(p => p.path === location.pathname);

  // Position the portal dropdown beneath the button
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dropdownW = 288; // w-72 = 18rem = 288px
    // Prefer aligning left edge to button's left, but clamp so it stays on screen
    const left = Math.min(rect.left, window.innerWidth - dropdownW - 8);
    setPos({ top: rect.bottom + 6, left: Math.max(8, left) });
  }, []);

  useLayoutEffect(() => {
    if (open) updatePos();
  }, [open, updatePos]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        ref.current && !ref.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const grouped = SECTION_ORDER.map(sectionId => ({
    ...SECTION_CONFIG[sectionId],
    id: sectionId,
    pages: pageVersions.filter(p => p.category === sectionId),
  })).filter(g => g.pages.length > 0);

  return (
    <div ref={ref} className="relative">
      <button
        ref={btnRef}
        onClick={() => setOpen(o => !o)}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors',
          open
            ? 'bg-candosa-orange/10 text-candosa-orange dark:bg-candosa-orange/15'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        )}
        aria-label="Switch page version"
      >
        <Layers size={14} />
        <span>{current?.version ?? 'v?'}</span>
        <ChevronDown size={11} className={cn('text-gray-400 transition-transform duration-150', open && 'rotate-180')} />
      </button>

      {open && ReactDOM.createPortal(
        <div ref={dropdownRef} style={{ position: 'fixed', top: pos.top, left: pos.left }} className="w-72 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl z-[9999] overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
            <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
              Page Versions
            </p>
          </div>

          <div className="max-h-[420px] overflow-y-auto py-1">
            {grouped.map(section => (
              <div key={section.id}>
                {/* Section header */}
                <div className="flex items-center gap-1.5 px-3 pt-3 pb-1">
                  <span className="text-[10px]">{section.emoji}</span>
                  <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                    {section.label}
                  </span>
                </div>

                {/* Pages in section */}
                {section.pages.map(page => {
                  const isActive = page.path === location.pathname;
                  return (
                    <button
                      key={page.id}
                      onClick={() => { navigate(page.path); setOpen(false); }}
                      className={cn(
                        'w-full flex items-start gap-2.5 px-3 py-2 text-left transition-colors',
                        isActive
                          ? 'bg-candosa-orange/8 border-l-2 border-candosa-orange pl-[10px]'
                          : 'border-l-2 border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/60'
                      )}
                    >
                      <div className="flex-1 min-w-0 pt-px">
                        <p className={cn(
                          'text-xs font-medium truncate',
                          isActive ? 'text-candosa-orange' : 'text-gray-800 dark:text-gray-200'
                        )}>
                          {page.label}
                        </p>
                        {page.description && (
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate mt-0.5">
                            {page.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        <span className={cn(
                          'text-[9px] font-bold px-1.5 py-0.5 rounded-full',
                          isActive
                            ? 'bg-candosa-orange text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                        )}>
                          {page.version}
                        </span>
                        {isActive && <Check size={11} className="text-candosa-orange" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
