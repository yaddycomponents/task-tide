import type { AccountPanelUser } from './AccountPanel'
import { AccountPanel } from './AccountPanel'
import { BrandLogo } from './BrandLogo'
import { GlobalSearch } from './GlobalSearch'
import {
  NavigationMenu,
  type NavigationItemId,
} from './NavigationMenu'
import styles from './Sidebar.module.css'

export interface SidebarProps {
  activeItem: NavigationItemId
  onNavigationChange: (item: NavigationItemId) => void
  onSearch: (query: string) => void
  user: AccountPanelUser
  onLogout: () => void
}

export function Sidebar({
  activeItem,
  onLogout,
  onNavigationChange,
  onSearch,
  user,
}: SidebarProps) {
  return (
    <div className={styles.root}>
      <BrandLogo name="TaskTide" />
      <GlobalSearch onSearch={onSearch} />
      <NavigationMenu
        activeItem={activeItem}
        onItemSelect={onNavigationChange}
      />
      <AccountPanel onLogout={onLogout} user={user} />
    </div>
  )
}
