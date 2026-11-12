import { CalendarDays, Image as ImageIcon, Search } from "lucide-react"
import clsx from "clsx"

const tabs = [
  { key: "text", label: "Text Scan", icon: Search },
  { key: "date", label: "Date Scan", icon: CalendarDays },
  { key: "image", label: "Image Scan", icon: ImageIcon },
]

const ScannerTabs = ({ activeTab, setActiveTab }) => {
  return (
    <div className="inline-flex w-full items-center gap-1 rounded-xl border border-white/[0.08] bg-[#1E1E24] p-1">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const active = activeTab === tab.key
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm",
              active
                ? "bg-[#0F5A6E] text-[#E5DAC8] shadow-[0_0_15px_rgba(15,90,110,0.5)]"
                : "text-white/55 hover:bg-white/[0.05] hover:text-white"
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.label.replace(" Scan", "")}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ScannerTabs
