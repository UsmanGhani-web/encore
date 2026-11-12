import { navigationByRole, roleMeta } from '@/config/navigation'
import PlaceholderPage from '@/pages/shared/PlaceholderPage'

/**
 * Builds <Route> children for a role: the index route renders the supplied
 * Overview component, paths present in `overrides` render their element,
 * and every other nav item falls back to a wired-up placeholder.
 */
export function buildRoleRoutes(role, OverviewComponent, overrides = {}) {
  const base = roleMeta[role].base
  return navigationByRole[role].map((item) => {
    const relativePath = item.path === base ? '' : item.path.replace(`${base}/`, '')
    const isIndex = item.path === base

    let element = overrides[item.path] ?? <PlaceholderPage title={item.label} icon={item.icon} />
    if (isIndex) element = <OverviewComponent />

    return {
      index: isIndex,
      path: isIndex ? undefined : relativePath,
      element,
    }
  })
}
