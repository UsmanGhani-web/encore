import { useMemo } from "react"
import { cn } from "@/lib/utils"

/**
 * FlipText — High-performance 3D barrel-flip animation per character.
 * Uses millisecond timing for snappy response.
 */
export function FlipText({
  className,
  children,
  duration = 0.5, // seconds (or ms if > 10)
  delay = 0.02,
  loop = false,
  separator = " ",
  together = false,
}) {
  const text = typeof children === 'string' ? children.trim() : String(children ?? '')
  const words = useMemo(() => text.split(separator), [text, separator])
  const totalChars = text.length

  // Convert duration to milliseconds if passed in seconds
  const durationMs = duration > 10 ? duration : Math.round(duration * 1000)
  const baseDelayMs = delay > 10 ? delay : Math.round(delay * 1000)

  const getCharIndex = (wordIndex, charIndex) => {
    let index = 0
    for (let i = 0; i < wordIndex; i++) {
      index += words[i].length + (separator === " " ? 1 : separator.length)
    }
    return index + charIndex
  }

  return (
    <>
      <style>{`
        @keyframes barrelFlipIn {
          0% {
            transform: rotateX(-90deg) translateY(-8px);
            opacity: 0;
            filter: blur(2px);
          }
          60% {
            transform: rotateX(20deg) translateY(0);
            opacity: 1;
            filter: blur(0px);
          }
          100% {
            transform: rotateX(0deg) translateY(0);
            opacity: 1;
            filter: blur(0px);
          }
        }
        @keyframes barrelFlipLoop {
          0%, 100% { transform: rotateX(0deg); opacity: 1; }
          40% { transform: rotateX(-90deg); opacity: 0; }
          60% { transform: rotateX(90deg); opacity: 0; }
          80% { transform: rotateX(0deg); opacity: 1; }
        }
        .flip-char-ms {
          display: inline-block;
          animation-name: ${loop ? 'barrelFlipLoop' : 'barrelFlipIn'};
          animation-duration: var(--flip-duration-ms);
          animation-delay: var(--flip-delay-ms);
          animation-iteration-count: ${loop ? 'infinite' : '1'};
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          animation-fill-mode: both;
          transform-origin: 50% 60%;
          backface-visibility: hidden;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .flip-char-ms { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>
      <span
        className={cn("flip-text-wrapper inline leading-normal", className)}
        style={{ perspective: "800px" }}
      >
        {words.map((word, wordIndex) => {
          const chars = word.split("")
          return (
            <span
              key={wordIndex}
              className="word inline-block whitespace-nowrap"
              style={{ transformStyle: "preserve-3d" }}
            >
              {chars.map((char, charIndex) => {
                const currentGlobalIndex = getCharIndex(wordIndex, charIndex)
                let calculatedDelayMs = baseDelayMs
                if (!together) {
                  // Snappy progressive delay in milliseconds
                  calculatedDelayMs = baseDelayMs + Math.min(1200, currentGlobalIndex * 15)
                }
                return (
                  <span
                    key={charIndex}
                    className="flip-char-ms"
                    data-char={char}
                    style={{
                      "--flip-duration-ms": `${durationMs}ms`,
                      "--flip-delay-ms": `${calculatedDelayMs}ms`,
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {char}
                  </span>
                )
              })}
              {separator === " " && wordIndex < words.length - 1 && (
                <span className="whitespace inline">&nbsp;</span>
              )}
              {separator !== " " && wordIndex < words.length - 1 && (
                <span className="separator inline">{separator}</span>
              )}
            </span>
          )
        })}
      </span>
    </>
  )
}
export default FlipText
