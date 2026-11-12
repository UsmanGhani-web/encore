import { Outlet } from 'react-router-dom'
import FloatingMenu from '@/components/ui/floating-menu'
import BackToTop from '@/components/BackToTop'

export default function AppShell() {
  return (
    <>
      <Outlet />
      <FloatingMenu />
      <BackToTop />
    </>
  )
}
