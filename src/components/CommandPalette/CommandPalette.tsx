import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Command, X } from 'lucide-react';
import { pageVersions, searchPages, type PageVersion, SECTION_ORDER, SECTION_CONFIG } from '../../config/pageVersions';

interface PageRowProps {
  page: PageVersion;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
}

const PageRow: React.FC<PageRowProps> = ({ page, isSelected, onSelect, onHover }) => (
  <button
    onClick={onSelect}
    onMouseEnter={onHover}
    className={`w-full px-3 py-2 text-left transition-colors flex items-center justify-between gap-3 border-l-2 ${
      isSelected
        ? 'bg-candosa-orange/5 dark:bg-candosa-orange/10 border-candosa-orange'
        : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 border-transparent'
    }`}
  >
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <h3 className={`text-sm font-medium truncate ${isSelected ? 'text-candosa-orange' : 'text-gray-900 dark:text-white'}`}>
          {page.label}
        </h3>
        {page.version !== 'v1' && (
          <span className="px-1.5 py-0.5 text-[9px] font-medium bg-candosa-orange/10 text-candosa-orange rounded flex-shrink-0">
            {page.version}
          </span>
        )}
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{page.description ?? page.path}</p>
    </div>
    {isSelected && (
      <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-[10px] font-medium text-gray-400 dark:text-gray-300 flex-shrink-0">
        ↵
      </kbd>
    )}
  </button>
);

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  // const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filteredPages, setFilteredPages] = useState<PageVersion[]>(pageVersions);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Update filtered pages when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      setFilteredPages(searchPages(searchQuery));
    } else {
      setFilteredPages(pageVersions);
    }
    setSelectedIndex(0);
  }, [searchQuery]);

  // Focus input when palette opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setSearchQuery('');
    }
  }, [isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, filteredPages.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredPages[selectedIndex]) {
            handleSelectPage(filteredPages[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredPages, onClose]);

  const handleSelectPage = (page: PageVersion) => {
    navigate(page.path);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Build grouped view (same order as FlowsPage)
  const groupedPages = SECTION_ORDER.reduce<Record<string, PageVersion[]>>((acc, cat) => {
    const pages = filteredPages.filter((p) => (p.category ?? 'general') === cat);
    if (pages.length > 0) acc[cat] = pages;
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-[10vh] bg-black/50 dark:bg-black/70 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="w-full max-w-2xl mx-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
        {/* Search Input */}
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-200 dark:border-gray-700">
          <Search size={16} className="text-gray-400 dark:text-gray-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pages..."
            className="flex-1 bg-transparent outline-none text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="Close (Esc)"
          >
            <X size={16} className="text-gray-400 dark:text-gray-500" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[65vh] overflow-y-auto">
          {filteredPages.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">No pages found</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Try searching with different keywords</p>
            </div>
          ) : (
            <div className="py-1">
              {Object.entries(groupedPages).map(([cat, pages]) => {
                const cfg = SECTION_CONFIG[cat] ?? { label: cat };
                return (
                  <div key={cat}>
                    {/* Section header */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border-y border-gray-100 dark:border-gray-700">
                      <span className="text-[10px]">{cfg.emoji}</span>
                      <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {cfg.label}
                      </span>
                      <span className="ml-auto text-[10px] text-gray-400 dark:text-gray-600">{pages.length}</span>
                    </div>
                    {pages.map((page) => {
                      const globalIndex = filteredPages.indexOf(page);
                      return (
                        <PageRow
                          key={page.id}
                          page={page}
                          isSelected={globalIndex === selectedIndex}
                          onSelect={() => handleSelectPage(page)}
                          onHover={() => setSelectedIndex(globalIndex)}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with keyboard hints */}
        <div className="px-3 py-1.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded text-[10px] font-medium">
                  ↑↓
                </kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded text-[10px] font-medium">
                  ↵
                </kbd>
                Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded text-[10px] font-medium">
                  Esc
                </kbd>
                Close
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded text-[10px] font-medium">
                  ⌘H
                </kbd>
                Home
              </span>
            </div>
            <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500">
              <Command size={11} />
              <span>+K</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
