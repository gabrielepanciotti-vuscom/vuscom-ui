import { LogOut, Settings } from "lucide-react";

export default function SidebarUserMenu({
  user,
  isCollapsed,
  showUserMenu,
  setShowUserMenu,
  onOpenProfile,
  onLogout,
  userMenuExtras,
}) {
  return (
    <div className="relative" data-user-menu>
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        className={`w-full flex items-center hover:bg-gray-50 dark:hover:bg-white/[0.04] rounded-md transition-colors ${
          isCollapsed ? "justify-center p-1" : "gap-2.5 px-2 py-1.5"
        }`}
        title={isCollapsed ? user?.username : undefined}
      >
        <div className="w-[30px] h-[30px] bg-brand-50 dark:bg-brand-500/[0.15] rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-brand-600 dark:text-brand-400 text-[11px] font-semibold">
            {user?.initials ||
              user?.username?.substring(0, 2).toUpperCase() ||
              "??"}
          </span>
        </div>
        {!isCollapsed && (
          <>
            <div className="flex-1 min-w-0 text-left">
              <div className="text-slate-900 dark:text-slate-200 text-xs font-medium truncate">
                {user?.username}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                {user?.ruolo}
              </div>
            </div>
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
          </>
        )}
      </button>

      {showUserMenu && (
        <div
          className={`absolute bottom-full mb-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-white/10 z-[9999] py-1 ${
            isCollapsed ? "left-full ml-2 w-48" : "left-0 w-full"
          }`}
        >
          <button
            onMouseDown={(e) => {
              e.stopPropagation();
              setShowUserMenu(false);
              onOpenProfile?.();
            }}
            className="w-full text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/[0.06] flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Gestione Profilo
          </button>
          {userMenuExtras.map((entry) => {
            const EntryIcon = entry.icon;
            return (
              <button
                key={entry.id || entry.label}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setShowUserMenu(false);
                  entry.onClick?.();
                }}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/[0.06] flex items-center gap-2"
              >
                {EntryIcon && <EntryIcon className="w-4 h-4" />}
                {entry.label}
              </button>
            );
          })}
          <div className="border-t border-gray-100 dark:border-white/[0.06]" />
          <button
            onMouseDown={(e) => {
              e.stopPropagation();
              setShowUserMenu(false);
              onLogout?.();
            }}
            className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Esci
          </button>
        </div>
      )}
    </div>
  );
}
