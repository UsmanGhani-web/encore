import { Link } from 'react-router-dom'
import { LogoLockup } from '@/components/common/Logo'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'

export default function PublicPage({ title, subtitle, maxWidth = 'max-w-5xl', children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#070D14] text-white selection:bg-[#0E4B5E]/50">
      <PublicHeader />
      <div className={`mx-auto w-full ${maxWidth} flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8`}>
        {title && <h1 className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">{title}</h1>}
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-white/60 sm:text-base">{subtitle}</p>}
        <div className="mt-6 sm:mt-7">{children}</div>
      </div>
      <PublicFooter />
    </div>
  )
}
