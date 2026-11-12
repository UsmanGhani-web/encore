import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { FlipText } from '@/components/ui/flip-text'

const VIDEO_SRC = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/175fbbcd-e50a-480c-bab2-ca16d4678322.mp4'
const POSTER_SRC = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/726b168c-da47-4682-a255-cc3e02f89bae.jpg'

export function PillHeroSection({ onExploreClick }) {
  const videoRef = useRef(null)
  const sectionRef = useRef(null)

  // Scroll animations: completely closed at scroll 0, smoothly widens on scroll down, collapses back on scroll up
  const { scrollY } = useScroll()

  // Pill starts closed (0px width) and opens up to 680px on scroll
  const pillWidth = useTransform(scrollY, [0, 360], [0, 680])
  const pillBorderOpacity = useTransform(scrollY, [0, 40], [0, 1])
  const textLeftX = useTransform(scrollY, [0, 360], [0, -36])
  const textRightX = useTransform(scrollY, [0, 360], [0, 36])
  const videoScale = useTransform(scrollY, [0, 360], [1.1, 1.35])
  const bgGlowOpacity = useTransform(scrollY, [0, 300], [0.15, 0.5])

  return (
    <motion.section
      ref={sectionRef}
      className="relative min-h-[600px] sm:min-h-[680px] md:min-h-[740px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#070D14] flex flex-col justify-between p-6 sm:p-10 lg:p-14 shadow-2xl"
    >
      {/* Background SVG with subtle flowing curves */}
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <svg
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-100,750 C300,700 600,450 1100,320 C1300,270 1500,100 1600,-50"
            fill="none"
            stroke="rgba(229, 218, 200, 0.4)"
            strokeWidth="2.5"
          />
          <path
            d="M-150,680 C320,620 720,400 1200,240 C1400,180 1550,50 1650,-80"
            fill="none"
            stroke="rgba(14, 75, 94, 0.55)"
            strokeWidth="3.2"
          />
          <path
            d="M-50,820 C250,760 550,520 980,410 C1250,340 1450,180 1580,20"
            fill="none"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {/* Dynamic ambient glow behind the expanding pill */}
      <motion.div
        aria-hidden
        style={{ opacity: bgGlowOpacity }}
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[750px] rounded-full bg-[#0E4B5E]/30 blur-[130px]"
      />

      {/* Empty top spacing replacing previous badge & sound icon */}
      <div className="relative z-10 h-6" />

      {/* CENTER: THE EXPANDING PILL HERO ("EVE" + Pill + "NTS") */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-6 sm:py-10">
        <div className="flex flex-row items-center justify-center gap-1 sm:gap-3 md:gap-4">
          {/* Left Text: "EVE" */}
          <motion.h1
            style={{ x: textLeftX }}
            className="select-none font-display text-[64px] sm:text-[100px] md:text-[130px] lg:text-[160px] font-black tracking-[-0.05em] leading-none text-white drop-shadow-2xl"
          >
            <FlipText duration={2.4} delay={0.2} together>EVE</FlipText>
          </motion.h1>

          {/* Stadium-shaped Video Pill: starts closed (0px) and expands width on scroll down */}
          <motion.div
            style={{ width: pillWidth, opacity: pillBorderOpacity }}
            className="relative h-[80px] sm:h-[115px] md:h-[145px] lg:h-[165px] min-w-0 max-w-[90vw] overflow-hidden rounded-full border-2 border-[#E5DAC8]/40 bg-[#0E1A26] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] will-change-[width,transform]"
          >
            {/* Looping scene video inside pill */}
            <motion.video
              ref={videoRef}
              src={VIDEO_SRC}
              poster={POSTER_SRC}
              autoPlay
              loop
              muted
              playsInline
              style={{ scale: videoScale }}
              className="h-full w-full object-cover object-top will-change-transform"
            />
            {/* Inner vignette glow */}
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_24px_rgba(0,0,0,0.5)]" />
          </motion.div>

          {/* Right Text: "NTS" */}
          <motion.h1
            style={{ x: textRightX }}
            className="select-none font-display text-[64px] sm:text-[100px] md:text-[130px] lg:text-[160px] font-black tracking-[-0.05em] leading-none text-white drop-shadow-2xl"
          >
            <FlipText duration={2.4} delay={0.9} together>NTS</FlipText>
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-6 max-w-xl text-center text-xs sm:text-sm md:text-base leading-relaxed text-white/60"
        >
          Where world-class technology summits, design conventions, and global exhibitions find their encore.
        </motion.p>
      </div>

      {/* FOOTER BAR: Call to actions */}
      <div className="relative z-10 flex flex-col gap-5 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl text-xs sm:text-[13px] leading-relaxed text-white/80">
          <FlipText duration={0.45} delay={0.05} loop={false} className="text-white/90">
            Explore verified architectural stages and world-class developer summits. Connect directly with visionary exhibitors and organizers worldwide.
          </FlipText>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/events"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5DAC8] px-6 text-xs font-bold text-[#070D14] shadow-lg transition-all hover:bg-[#F2E8D8] hover:scale-105 active:scale-95"
          >
            <span>Browse All Events</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/venue"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-5 text-xs font-semibold text-white transition hover:bg-white/[0.08]"
          >
            <span>3D Venue Tours</span>
          </Link>
        </div>
      </div>
    </motion.section>
  )
}

export default PillHeroSection
