import { Outlet } from 'react-router-dom'
import FloatingMenu from '@/components/ui/floating-menu'
import BackToTop from '@/components/BackToTop'
import MaintenanceOverlay from '@/components/maintenance/MaintenanceOverlay'

export default function AppShell() {
  return (
    <>
      <MaintenanceOverlay />
      <Outlet />
      <FloatingMenu />
      <BackToTop />
    </>
  )
}
