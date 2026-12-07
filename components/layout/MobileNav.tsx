"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useCallback, useMemo, useRef } from "react";
import { tools, categories, groupToolsByCategory } from "@/lib/tools/registry";
import { HomeIcon, XIcon, StarIcon } from "@/components/ui/icons";
import { useFavoritesStore, toggleFavoriteWithToast } from "@/stores/favorites";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { favorites } = useFavoritesStore();
  const navRef = useRef<HTMLElement>(null);

  const handleToggleFavorite = useCallback((toolId: string, toolName: string) => {
    toggleFavoriteWithToast(toolId, toolName);
  }, []);

  const { favoriteTools, toolsByCategory } = useMemo(() => {
    return {
      favoriteTools: tools.filter((tool) => favorites.includes(tool.id)),
      toolsByCategory: groupToolsByCategory(favorites),
    };
  }, [favorites]);

  // Handle escape key to close
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  // Auto-scroll to active tool when nav opens
  useEffect(() => {
    if (isOpen && navRef.current) {
      // Small delay to allow animation to start
      const timer = setTimeout(() => {
        const activeLink = navRef.current?.querySelector('[data-active="true"]');
        if (activeLink) {
          activeLink.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Don't render anything if closed (but keep in DOM for animation)
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with fade animation */}
      <div
        className="fixed inset-0 bg-black/50 z-40 md:hidden animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
        style={{ animationDuration: "150ms" }}
      />

      {/* Drawer with slide animation */}
      <div
        className="fixed inset-y-0 left-0 w-64 bg-bg-panel border-r border-border z-50 md:hidden flex flex-col animate-slideIn safe-area-top"
        style={{ animationDuration: "200ms" }}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-12 px-4 border-b border-border">
          <span className="font-semibold text-text-primary">Textsy</span>
          <button
            onClick={onClose}
            className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded transition-colors"
            aria-label="Close menu"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Cross-site links */}
        <div className="px-4 py-2.5 border-b border-border flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-text-secondary">
          <a href="https://www.kpruthvi.com" className="hover:text-text-primary transition-colors">Hub</a>
          <a href="https://portfolio.kpruthvi.com" className="hover:text-text-primary transition-colors">Portfolio</a>
          <a href="https://convert.kpruthvi.com" className="hover:text-text-primary transition-colors">Convert</a>
          <a href="https://www.kpruthvi.com/contact.html" className="hover:text-text-primary transition-colors">Contact</a>
        </div>

        {/* Sticky Home link */}
        <Link
          href="/"
          onClick={onClose}
          className={`flex items-center gap-3 px-4 py-2.5 border-b border-border transition-colors ${
            pathname === "/"
              ? "bg-bg-hover text-accent"
              : "text-text-secondary hover:bg-bg-hover hover:text-text-primary"
          }`}
        >
          <HomeIcon size={18} />
          <span>Home</span>
        </Link>

        {/* Navigation - scrollable */}
        <nav ref={navRef} className="flex-1 overflow-y-auto py-2">
          {/* Favorites */}
          {favoriteTools.length > 0 && (
            <>
              <div className="my-2 mx-4 border-t border-border" />
              <div className="flex items-center gap-2 px-4 py-1.5">
                <StarIcon size={12} filled className="text-warning" />
                <span className="text-xs font-medium text-text-muted">Favorites</span>
              </div>
              {favoriteTools.map((tool) => {
                const Icon = tool.icon;
                const isActive = pathname === tool.path || pathname === `${tool.path}/`;
                return (
                  <div key={tool.id} className="flex items-center">
                    <Link
                      href={tool.path}
                      onClick={onClose}
                      data-active={isActive}
                      className={`flex-1 flex items-center gap-3 pl-4 pr-2 py-2.5 transition-colors ${
                        isActive
                          ? "bg-bg-hover text-accent"
                          : "text-text-secondary hover:bg-bg-hover hover:text-text-primary"
                      }`}
                    >
                      <Icon size={18} />
                      <span>{tool.name}</span>
                    </Link>
                    <button
                      onClick={() => handleToggleFavorite(tool.id, tool.name)}
                      className="p-2 text-warning hover:bg-bg-hover rounded transition-colors star-button"
                      aria-label="Remove from favorites"
                    >
                      <StarIcon size={14} filled />
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {/* Tools by category */}
          {categories.map((category) => {
            const categoryTools = toolsByCategory[category.id];
            if (categoryTools.length === 0) return null;

            return (
              <div key={category.id}>
                <div className="my-2 mx-4 border-t border-border" />
                <div className="px-4 py-1.5 text-xs font-medium text-text-muted">
                  {category.name}
                </div>
                {categoryTools.map((tool) => {
                  const Icon = tool.icon;
                  const isActive = pathname === tool.path || pathname === `${tool.path}/`;
                  return (
                    <div key={tool.id} className="flex items-center">
                      <Link
                        href={tool.path}
                        onClick={onClose}
                        data-active={isActive}
                        className={`flex-1 flex items-center gap-3 pl-4 pr-2 py-2.5 transition-colors ${
                          isActive
                            ? "bg-bg-hover text-accent"
                            : "text-text-secondary hover:bg-bg-hover hover:text-text-primary"
                        }`}
                      >
                        <Icon size={18} />
                        <span>{tool.name}</span>
                      </Link>
                      <button
                        onClick={() => handleToggleFavorite(tool.id, tool.name)}
                        className="p-2 text-text-muted hover:text-warning hover:bg-bg-hover rounded transition-colors star-button"
                        aria-label="Add to favorites"
                      >
                        <StarIcon size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Footer - with safe area for home indicator */}
        <div className="px-4 pt-3 pb-3 border-t border-border text-xs text-text-muted safe-area-bottom">
          <p>
            &copy; 2026 Pruthvi Kauticwar &middot;{" "}
            <a
              href="https://kpruthvi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-secondary transition-colors"
            >
              kpruthvi.com
            </a>
            {" "}&middot;{" "}
            <Link
              href="/privacy"
              onClick={onClose}
              className="hover:text-text-secondary transition-colors"
            >
              Privacy
            </Link>
            {" "}&middot;{" "}
            <a
              href="https://kpruthvi.com/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-secondary transition-colors"
            >
              Contact
            </a>
            {" "}&middot;{" "}
            <a
              href="https://github.com/pruthvi2805/text-lab"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-secondary transition-colors"
            >
              GitHub
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
