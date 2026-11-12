import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, Printer, RotateCcw, Scissors } from "lucide-react"

function getLineVariants(reduceMotion) {
  return {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 5, clipPath: "inset(0 0 100% 0)" },
    visible: {
      opacity: 1,
      y: 0,
      clipPath: "inset(0 0 0% 0)",
      transition: { duration: reduceMotion ? 0 : 0.16, ease: "easeOut" },
    },
  }
}

function getLineReveal(reduceMotion) {
  return {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.18,
        staggerChildren: reduceMotion ? 0 : 0.11,
      },
    },
  }
}

const methodLabels = {
  card: "Card",
  upi: "UPI",
  netbanking: "Bank transfer",
  wallet: "Wallet",
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
}

const barcodeBars = [
  2, 1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 2, 3, 1, 1, 4, 2, 3, 1, 2, 4,
  1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4,
]

function makeTearPath(torn) {
  const points = Array.from({ length: 25 }, (_, index) => {
    const x = (index / 24) * 240
    const y = torn ? (index % 2 === 0 ? 3 : 10) : 10
    return [x, y]
  }).reverse()

  return `M0 0H240V${torn ? 3 : 10} ${points.map(([x, y]) => `L${x} ${y}`).join(" ")} Z`
}

function ActionButton({ children, disabled, onClick, pressed, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 text-[10px] font-bold tracking-[0.12em] text-white/75 transition duration-150 hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A48] disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}

export default function WaitlistTicketPrinter({
  waitlistNumber,
  totalWaitlist,
  eventTitle,
  eventDate,
  onToggleBW,
}) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const [status, setStatus] = useState("idle") // idle | printing | printed | tearing
  const [bwMode, setBwMode] = useState(false)

  const ticketNumber = waitlistNumber || Math.floor(Math.random() * 10000) + 1
  const totalDisplay = totalWaitlist || Math.floor(Math.random() * 5000) + 1

  const lineVariants = getLineVariants(reduceMotion)
  const textRevealVariants = getLineReveal(reduceMotion)

  return (
    <div className="relative z-30 max-w-md w-full max-w-sm mx-auto">
      <AnimatePresence>
        {status === "printing" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {status !== "idle" && (
          <motion.div
            initial={{ y: 20, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.95, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              duration: reduceMotion ? 0 : 0.8,
            }}
            className="relative z-10"
          >
            {/* Printer Machine Base */}
            <div className="bg-[#1E1E24] rounded-t-2xl p-4 shadow-lg">
              <div className="h-8 w-full bg-[#0F5A6E] rounded-b-2xl"></div>
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-bold text-[#DF9638] uppercase">PRINTER</span>
                <ActionButton
                  label="Cancel"
                  onClick={() => setStatus("idle")}
                  className="rounded-full bg-white/[0.05] text-white text-xs px-2 py-1"
                >
                  <RotateCcw className="h-3 w-3" />
                </ActionButton>
              </div>
            </div>

            {/* Ticket */}
            <div className="rounded-b-2xl" style={{ backgroundColor: bwMode ? "black" : "#1E1E24" }}>
              <div className="h-10 w-full bg-[#0F5A6E] rounded-t-2xl"></div>

              {/* Ticket Content */}
              <div className="p-6">
                {/* Ticket Title */}
                <h1 className={`text-[20px] font-bold uppercase tracking-wider ${bwMode ? "text-black" : "text-[#0F5A6E]"}`}>
                  ENCORE EARLY ACCESS
                </h1>

                {/* Ticket Details */}
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">
                      Waitlist Number
                    </span>
                    <span className={`text-[32px] font-bold ${bwMode ? "text-black" : "text-[#0F5A6E]"}`}>
                      {ticketNumber}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">
                      Position in Line
                    </span>
                    <span className={`text-[24px] font-medium ${bwMode ? "text-black" : "text-[#0F5A6E]"}`}>
                      No. {ticketNumber} of {totalDisplay}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">
                      Event
                    </span>
                    <span className={`text-[20px] font-medium ${bwMode ? "text-black" : "text-[#0F5A6E]"}`}>
                      {eventTitle}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">
                      Event Date
                    </span>
                    <span className={`text-[20px] font-medium ${bwMode ? "text-black" : "text-[#0F5A6E]"}`}>
                      {eventDate || "TBD"}
                    </span>
                  </div>
                </div>

                {/* Tear Line */}
                <div className={`mt-6 transform ${status === "tearing" ? "rotate-[20deg]" : "rotate-0"} transition-transform duration-500`}>
                  <div className="h-1 w-full bg-[#DF9638]"></div>
                </div>
              </div>

              {/* Printer Bottom */}
              <div className="p-4 border-t border-white/[0.08]">
                <ActionButton
                  label="Print Another"
                  onClick={() => setStatus("idle")}
                  className="rounded-full bg-[#0F5A6E] text-white text-sm px-4 py-2"
                >
                  Print Another
                </ActionButton>
                <ActionButton
                  label="Close"
                  onClick={() => setStatus("idle")}
                  className="rounded-full bg-white/[0.05] text-white text-sm px-4 py-2 ml-2"
                >
                  Close
                </ActionButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tear Effect */}
      {status === "tearing" && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full pointer-events-none">
          <div className="h-1 w-full bg-white/[0.1] rotate-6 transform origin-bottom-left">
            {barcodeBars.map((height, index) => (
              <span
                key={index}
                className="w-0.5 bg-white absolute left-1/2 -translate-x-1/2"
                style={{ height: `${height * 4}px` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
