import { Select } from '@/components/common/Field'

export default function EventPicker({ events, value, onChange, placeholder = 'Select an event', includeAll = false, allLabel = 'All events' }) {
  return (
    <Select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className="sm:w-72">
      <option value="" disabled>
        {placeholder}
      </option>
      {includeAll && <option value="__all__">{allLabel}</option>}
      {events.map((ev) => (
        <option key={ev._id} value={ev._id}>
          {ev.title}
        </option>
      ))}
    </Select>
  )
}
