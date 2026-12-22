import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SezioneNav from "./SezioneNav.jsx";
import { ChevronRight } from "lucide-react";

const BADGE_TONES = {
  red: "bg-red-600 text-white",
  amber: "bg-amber-500 text-amber-950",
  neutral: "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300",
};

export default function useSidebarItems({ expandedGroups, onToggleGroup, onClose }) {
  const location = useLocation();
  const [hoveredGroup, setHoveredGroup] = useState(null);

  const isActive = (item) => {
    if (!item?.to) return false;
    if (item.to.includes("?")) {
      const [percorso, query] = item.to.split("?");
      if (location.pathname !== percorso) return false;
      const attuali = new URLSearchParams(location.search);
      return [...new URLSearchParams(query)].every(
        ([k, v]) => attuali.get(k) === v,
      );
    }
    // matchPrefix serve alle sezioni con sottopagine (es. /offerte/123), che
    // altrimenti spengono l'evidenziazione appena si entra nel dettaglio.
    if (item.matchPrefix) {
      return (
        location.pathname === item.to ||
        location.pathname.startsWith(`${item.to}/`)
      );
    }
    return location.pathname === item.to;
  };

  const isGroupActive = (group) =>
    (group.children || []).some((c) =>
      c.children ? isGroupActive(c) : isActive(c),
    );

  const renderLeaf = (item, isCollapsed, indent = false) => {
    const active = isActive(item);
    const Icon = item.icon;
    return (
      <Link
        key={item.id || item.to}
        to={item.to}
        onClick={onClose}
        className={`group relative flex items-center gap-2.5 py-2 rounded-[7px] mb-0.5 text-[13px] transition-colors border-l-[3px] ${
          isCollapsed
            ? "justify-center px-2.5"
            : indent
              ? "pl-7 pr-2.5"
              : "px-2.5"
        } ${
          active
            ? "border-brand-500 bg-brand-50 dark:bg-brand-500/[0.12] text-brand-700 dark:text-brand-300 font-semibold"
            : "border-transparent text-slate-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-white/[0.04]"
        }`}
      >
        {Icon && (
          <Icon
            className={`w-4 h-4 flex-shrink-0 ${active ? "text-brand-600 dark:text-brand-400" : "text-slate-400 dark:text-slate-600"}`}
          />
        )}
        {!isCollapsed && <span className="truncate">{item.label}</span>}
        {!isCollapsed && item.badge > 0 && (
          <span
            className={`ml-auto min-w-[18px] rounded-full px-1.5 text-center text-[10px] font-bold leading-[18px] tabular-nums ${BADGE_TONES[item.badgeTone || "red"]}`}
          >
            {item.badge}
          </span>
        )}
        {isCollapsed && item.badge > 0 && (
          <span
            className={`absolute right-0.5 top-0.5 min-w-[16px] rounded-full px-1 text-center text-[9px] font-bold leading-4 tabular-nums ${BADGE_TONES[item.badgeTone || "red"]}`}
          >
            {item.badge}
          </span>
        )}
        {isCollapsed && (
          <span className="pointer-events-none absolute left-full ml-2 px-2 py-1 rounded-md bg-slate-900 dark:bg-slate-700 text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-lg">
            {item.label}
          </span>
        )}
      </Link>
    );
  };

  const renderGroup = (group, isCollapsed) => {
    const Icon = group.icon;
    const groupId = group.id || group.label;
    const expanded = expandedGroups?.has(groupId);
    const groupActive = isGroupActive(group);

    if (isCollapsed) {
      const isHover = hoveredGroup === groupId;
      return (
        <div
          key={groupId}
          className="relative"
          onMouseEnter={() => setHoveredGroup(groupId)}
          onMouseLeave={() => setHoveredGroup(null)}
        >
          <button
            type="button"
            className={`group relative flex items-center justify-center gap-2.5 px-2.5 py-2 rounded-[7px] mb-0.5 text-[13px] border-l-[3px] w-full transition-colors ${
              groupActive
                ? "border-brand-500 bg-brand-50 dark:bg-brand-500/[0.12] text-brand-700 dark:text-brand-300"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-white/[0.04]"
            }`}
            onClick={() => onToggleGroup?.(groupId)}
            title={group.label}
          >
            {Icon && (
              <Icon
                className={`w-4 h-4 ${groupActive ? "text-brand-600 dark:text-brand-400" : "text-slate-400 dark:text-slate-600"}`}
              />
            )}
          </button>
          {isHover && (
            <div className="absolute left-full top-0 ml-2 z-50 min-w-[200px] bg-white dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-lg shadow-xl py-1.5 px-1.5">
              <div className="px-2 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500">
                {group.label}
              </div>
              {group.children.map((child) => renderLeaf(child, false, false))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key={groupId} className="mb-0.5">
        <button
          type="button"
          onClick={() => onToggleGroup?.(groupId)}
          aria-expanded={!!expanded}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[7px] text-[13px] transition-colors border-l-[3px] border-transparent ${
            groupActive
              ? "text-slate-900 dark:text-slate-100 font-semibold"
              : "text-slate-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-white/[0.04]"
          }`}
        >
          {Icon && (
            <Icon
              className={`w-4 h-4 flex-shrink-0 ${groupActive ? "text-brand-600 dark:text-brand-400" : "text-slate-400 dark:text-slate-600"}`}
            />
          )}
          <span className="flex-1 text-left truncate">{group.label}</span>
          <ChevronRight
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${expanded ? "rotate-90" : ""}`}
          />
        </button>
        {expanded && (
          <div className="mt-0.5">
            {group.children.map((child) => renderLeaf(child, false, true))}
          </div>
        )}
      </div>
    );
  };

  const renderItem = (item, isCollapsed) => {
    if (item.section && item.children) {
      return (
        <SezioneNav
          key={item.id || item.section}
          section={item.section}
          collapsed={isCollapsed}
        >
          {item.children.map((child) => renderItem(child, isCollapsed))}
        </SezioneNav>
      );
    }
    return item.children
      ? renderGroup(item, isCollapsed)
      : renderLeaf(item, isCollapsed, false);
  };

  return renderItem;
}
