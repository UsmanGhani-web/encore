import markInk from '@/assets/encore-mark-ink.png'
import markLight from '@/assets/encore-mark.png'
import compactInk from '@/assets/encore-logo-compact-ink.png'
import compactLight from '@/assets/encore-logo-compact.png'
import wordmarkInk from '@/assets/encore-wordmark-ink.png'
import wordmarkLight from '@/assets/encore-wordmark.png'
import fullInk from '@/assets/encore-logo-full-ink.png'
import fullLight from '@/assets/encore-logo-full.png'

/** The icon-only glyph (flick + bracket + sparkle). tone="ink" for light surfaces, "light" for dark surfaces. */
export function LogoMark({ className, tone = 'ink' }) {
  return <img src={tone === 'ink' ? markInk : markLight} alt="" className={className} style={{ objectFit: 'contain' }} />
}

/** The "ENCORE" wordmark alone, no glyph or tagline. */
export function Wordmark({ className, tone = 'ink' }) {
  return <img src={tone === 'ink' ? wordmarkInk : wordmarkLight} alt="Encore" className={className} style={{ objectFit: 'contain' }} />
}

/** Glyph + wordmark, no tagline — the default lockup for headers and sidebars. */
export function LogoLockup({ className, tone = 'ink' }) {
  return (
    <img
      src={tone === 'ink' ? compactInk : compactLight}
      alt="Encore"
      className={className}
      style={{ objectFit: 'contain' }}
    />
  )
}

/** Full brand mark with tagline — for splash/marketing contexts. */
export function LogoFull({ className, tone = 'ink' }) {
  return <img src={tone === 'ink' ? fullInk : fullLight} alt="Encore — Events, Exhibitions, Beyond" className={className} style={{ objectFit: 'contain' }} />
}
