import { resolveImageUrl } from '@/lib/format'

function coverUrl(img) {
  if (!img) return null
  if (img.startsWith("http")) return img
  return resolveImageUrl(img)
}

function fmtShortDate(start, end) {
  if (!start) return ""
  const s = new Date(start)
  const e = end ? new Date(end) : s
  const mon = (d) => d.toLocaleDateString("en-US", { month: "short" })
  const day = (d) => d.getDate()
  return s.getMonth() === e.getMonth()
    ? `${day(s)}–${day(e)} ${mon(s)}`
    : `${day(s)} ${mon(s)} – ${day(e)} ${mon(e)}`
}

export function mapEventsToBooks(events) {
  return events.map((event) => {
    const category = (event.category || "General").split(",")[0].trim()
    const venue = event.venue || event.address || "Encore Venue"
    return {
      id: event._id,
      title: event.title,
      subtitle: `${venue} · ${fmtShortDate(event.startDate, event.endDate)}`,
      specs: event.description
        ? event.description.length > 90
          ? event.description.slice(0, 90).trimEnd() + "…"
          : event.description
        : category,
      image: coverUrl(event.coverImage) || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
      spineBg: "#0F5A6E",
      backBg: "#0A1117",
      link: `/events/${event._id}`,
      tag: category,
      description: event.description || "Experience this premium event venue with world-class facilities and exceptional service.",
      capacity: event.capacity || "TBD",
      date: fmtShortDate(event.startDate, event.endDate),
    }
  })
}
