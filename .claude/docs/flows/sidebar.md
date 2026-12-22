# Sidebar and mobile menu

> The portal shell coordinates route selection, desktop width and the mobile overlay.

## Trigger
- Mount the shell under a router or change the pathname.
- Toggle the sidebar, a group or the account menu.
- Open or dismiss the mobile menu.

## Flow
1. `src/templates/AppShell.jsx:AppShell` — normalize main and admin navigation with `src/navTree.js:normalizeNavTree`. Read the stored width preference and start with mobile closed.
2. `src/templates/AppShell.jsx:activeGroupIds` — find groups containing the current route. Match root exactly and other paths by equality or descendant path.
3. `src/templates/AppShell.jsx:AppShell` — on pathname change add active groups to the existing set, reset main scroll, clear the per-page opening and close mobile. Query-only changes do not trigger this effect.
4. `src/AppSidebar.jsx:AppSidebar` — render both desktop and mobile trees. `src/useSidebarItems.jsx:useSidebarItems` highlights leaves by exact path, optional path prefix or exact path plus all specified query values. A matching descendant highlights its group.
5. `src/templates/AppShell.jsx:toggleGroup` — copy the set and add or remove the selected ID. In compact mode hovering a group reveals its links.
6. `src/templates/AppShell.jsx:toggleCollapse` — in per-page compact mode toggle only the current opening. Otherwise, while pages request compact mode through `src/templates/AppShell.jsx:useSidebarCompatta`, keep the override until the last request ends. In normal mode persist the new preference.
7. `src/AppSidebar.jsx:AppSidebar` — opening mobile always shows the expanded layout. When closed, set inert and aria-hidden and disable pointer events on the overlay.
8. `src/templates/AppShell.jsx:chiudiConEsc` — Escape closes mobile and focuses the opener. Backdrop and leaf clicks invoke the close callback. Sidebar actions also receive a close callback when supplied as a render function.
9. `src/AppSidebar.jsx:AppSidebar` — share the open state between both trees. `src/SidebarUserMenu.jsx:SidebarUserMenu` toggles the account menu on click. On mouse down outside it, dismiss. For profile, extra actions and logout, dismiss before invoking the portal callback.

## Data
| Table or view | Read / write | Where |
|---|---|---|
| Router location | Read pathname and search | `src/useSidebarItems.jsx:useSidebarItems` |
| Local storage | Read and write desktop preference | `src/templates/AppShell.jsx:readCollapsed` |
| React state | Expanded IDs, mobile visibility and compact overrides | `src/templates/AppShell.jsx:AppShell` |

## External calls
None directly. Links use the router. Account actions belong to the portal.

## Errors
| Condition | What the caller sees |
|---|---|
| Storage unavailable | Default expanded preference, changes remain in memory |
| Optional account callback missing | The menu closes without a further action |
