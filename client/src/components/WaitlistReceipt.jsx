// Waitlist Receipt Component
import { useState } from "react"
import { CheckCircle2, Clipboard, Printer, AlertCircle } from "lucide-react"
import Button from "@/components/common/Button"

export function WaitlistReceipt({ event, email, invitedBy }) {
  const [status, setStatus] = useState("pending")
  const [printed, setPrinted] = useState(false)

  const handlePrint = async () => {
    setStatus("printing")
    // Simulate API call to record waitlist request
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setStatus("printed")
    setPrinted(true)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1E1E24]/90 backdrop-blur-xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-white">
          Waitlist Request for {event.title}
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrint}
          disabled={status !== "pending"}
        >
          <Printer className="h-3.5 w-3.5" /> Print Receipt
        </Button>
      </div>

      <div className="space-y-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">Event</span>
          <p className="mt-1 text-white">{event.title}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">Email</span>
          <p className="mt-1 text-white">{email}</p>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#DF9638]">Invited By</span>
          <p className="mt-1 text-white">{invitedBy || "Organizer"}</p>
        </div>
      </div>

      {status === "printed" && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#E5DAC8]">
            Receipt Generated
          </p>
          <p className="mt-1 text-white/60">
            Your waitlist request has been recorded. The organizer will review
            and notify you if a spot becomes available.
          </p>
        </div>
      )}
    </div>
  )
}
