import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Building2, Briefcase, Mail, Phone, Check, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react'

// Country codes with flags, dial codes, lengths, and national-number patterns
export const COUNTRY_CODES = [
  { code: '+92', country: 'Pakistan', flag: '🇵🇰', min: 10, max: 11, placeholder: '300 1234567', pattern: /^(?:03\d{9}|3\d{9})$/, hint: '10 digits starting with 3 (300 1234567) or 11 digits starting with 03 (0300 1234567)' },
  { code: '+1', country: 'US/CA', flag: '🇺🇸', min: 10, max: 10, placeholder: '(555) 234-5678', pattern: /^[2-9]\d{2}[2-9]\d{6}$/, hint: '10 digits (area & exchange codes start with 2-9)' },
  { code: '+44', country: 'UK', flag: '🇬🇧', min: 10, max: 11, placeholder: '7911 123456', pattern: /^(?:0?7[1-9]\d{8}|0?[12358]\d{8,9})$/, hint: '10-11 digits (e.g. 7911 123456)' },
  { code: '+91', country: 'India', flag: '🇮🇳', min: 10, max: 10, placeholder: '98765 43210', pattern: /^[6-9]\d{9}$/, hint: '10 digits starting with 6-9' },
  { code: '+971', country: 'UAE', flag: '🇦🇪', min: 9, max: 10, placeholder: '50 123 4567', pattern: /^0?5[024568]\d{7}$/, hint: '9 digits starting with 50, 52, 54, 55, 56, or 58' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦', min: 9, max: 10, placeholder: '50 123 4567', pattern: /^0?5[03456789]\d{7}$/, hint: '9 digits starting with 5' },
  { code: '+61', country: 'Australia', flag: '🇦🇺', min: 9, max: 10, placeholder: '412 345 678', pattern: /^(?:0?4\d{8}|0?[2378]\d{8})$/, hint: '9-10 digits (e.g. 412 345 678)' },
  { code: '+49', country: 'Germany', flag: '🇩🇪', min: 10, max: 11, placeholder: '151 23456789', pattern: /^1[567]\d{8,9}$/, hint: '10-11 digits starting with 15, 16, or 17' },
  { code: '+33', country: 'France', flag: '🇫🇷', min: 9, max: 9, placeholder: '6 12 34 56 78', pattern: /^[1-9]\d{8}$/, hint: '9 digits (e.g. 6 12 34 56 78)' },
  { code: '+81', country: 'Japan', flag: '🇯🇵', min: 10, max: 10, placeholder: '90-1234-5678', pattern: /^[1-9]\d{9}$/, hint: '10 digits (e.g. 90-1234-5678)' },
  { code: '+86', country: 'China', flag: '🇨🇳', min: 11, max: 11, placeholder: '138 1234 5678', pattern: /^1[3-9]\d{9}$/, hint: '11 digits starting with 13-19' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬', min: 8, max: 8, placeholder: '8123 4567', pattern: /^[689]\d{7}$/, hint: '8 digits starting with 6, 8, or 9' },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰', min: 8, max: 8, placeholder: '9123 4567', pattern: /^[2-9]\d{7}$/, hint: '8 digits starting with 2-9' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾', min: 9, max: 10, placeholder: '12-345 6789', pattern: /^1\d{8,9}$/, hint: '9-10 digits starting with 1' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭', min: 10, max: 10, placeholder: '917 123 4567', pattern: /^9\d{9}$/, hint: '10 digits starting with 9' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩', min: 9, max: 12, placeholder: '812-3456-7890', pattern: /^8\d{8,11}$/, hint: '9-12 digits starting with 8' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳', min: 9, max: 10, placeholder: '90 123 4567', pattern: /^(?:0?[35789]\d{8})$/, hint: '9-10 digits starting with 3, 5, 7, 8, or 9' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭', min: 9, max: 9, placeholder: '81 234 5678', pattern: /^[689]\d{8}$/, hint: '9 digits starting with 6, 8, or 9' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷', min: 9, max: 10, placeholder: '10-1234-5678', pattern: /^1[0-9]\d{7,8}$/, hint: '9-10 digits starting with 1' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷', min: 10, max: 11, placeholder: '(11) 98765-4321', pattern: /^(?:1[1-9]|2[12478]|3[1-578]|4[1-9]|5[13-5]|6[1-9]|7[13-579]|8[1-9]|9[1-9])(?:9\d{8}|[2-5]\d{7})$/, hint: 'Valid DDD + 9XXXXXXXX (mobile) or [2-5]XXXXXXX (landline)' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽', min: 10, max: 10, placeholder: '55 1234 5678', pattern: /^[1-9]\d{9}$/, hint: '10 digits (e.g. 55 1234 5678)' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦', min: 9, max: 9, placeholder: '82 123 4567', pattern: /^[1-9]\d{8}$/, hint: '9 digits (e.g. 82 123 4567)' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬', min: 10, max: 10, placeholder: '803 123 4567', pattern: /^[789][01]\d{8}$/, hint: '10 digits starting with 70, 80, 81, 90, or 91' },
  { code: '+254', country: 'Kenya', flag: '🇰🇪', min: 9, max: 9, placeholder: '712 345678', pattern: /^[17]\d{8}$/, hint: '9 digits starting with 1 or 7' },
  { code: '+20', country: 'Egypt', flag: '🇪🇬', min: 10, max: 10, placeholder: '100 123 4567', pattern: /^1[0125]\d{8}$/, hint: '10 digits starting with 10, 11, 12, or 15' },
  { code: '+90', country: 'Turkey', flag: '🇹🇷', min: 10, max: 10, placeholder: '532 123 4567', pattern: /^5\d{9}$/, hint: '10 digits starting with 5' },
  { code: '+7', country: 'Russia', flag: '🇷🇺', min: 10, max: 10, placeholder: '912 345-67-89', pattern: /^[3489]\d{9}$/, hint: '10 digits starting with 3, 4, 8, or 9' },
  { code: '+39', country: 'Italy', flag: '🇮🇹', min: 9, max: 10, placeholder: '320 123 4567', pattern: /^3\d{8,9}$/, hint: '9-10 digits starting with 3' },
  { code: '+34', country: 'Spain', flag: '🇪🇸', min: 9, max: 9, placeholder: '612 34 56 78', pattern: /^[6789]\d{8}$/, hint: '9 digits starting with 6-9' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱', min: 9, max: 9, placeholder: '6 12345678', pattern: /^6\d{8}$/, hint: '9 digits starting with 6' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭', min: 9, max: 9, placeholder: '79 123 45 67', pattern: /^7[5-9]\d{7}$/, hint: '9 digits starting with 75-79' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪', min: 9, max: 9, placeholder: '70-123 45 67', pattern: /^7[02369]\d{7}$/, hint: '9 digits starting with 70, 72, 73, 76, or 79' },
  { code: '+47', country: 'Norway', flag: '🇳🇴', min: 8, max: 8, placeholder: '412 34 567', pattern: /^[49]\d{7}$/, hint: '8 digits starting with 4 or 9' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰', min: 8, max: 8, placeholder: '20 12 34 56', pattern: /^[2-9]\d{7}$/, hint: '8 digits starting with 2-9' },
  { code: '+358', country: 'Finland', flag: '🇫🇮', min: 9, max: 10, placeholder: '40 1234567', pattern: /^4\d{8,9}$/, hint: '9-10 digits starting with 4' },
  { code: '+48', country: 'Poland', flag: '🇵🇱', min: 9, max: 9, placeholder: '512 345 678', pattern: /^[4-8]\d{8}$/, hint: '9 digits starting with 4-8' },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿', min: 9, max: 9, placeholder: '601 123 456', pattern: /^[67]\d{8}$/, hint: '9 digits starting with 6 or 7' },
  { code: '+36', country: 'Hungary', flag: '🇭🇺', min: 9, max: 9, placeholder: '20 123 4567', pattern: /^[2357]\d{8}$/, hint: '9 digits starting with 2, 3, 5, or 7' },
  { code: '+40', country: 'Romania', flag: '🇷🇴', min: 9, max: 9, placeholder: '712 345 678', pattern: /^7\d{8}$/, hint: '9 digits starting with 7' },
  { code: '+380', country: 'Ukraine', flag: '🇺🇦', min: 9, max: 9, placeholder: '50 123 4567', pattern: /^[3-9]\d{8}$/, hint: '9 digits starting with 3-9' },
]

// Auto-detect country code from client browser timezone
export function getDefaultCountryCode() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    if (tz.includes('Karachi') || tz.includes('Pakistan') || tz.includes('Islamabad')) return '+92'
    if (tz.includes('Calcutta') || tz.includes('Kolkata') || tz.includes('India')) return '+91'
    if (tz.includes('Dubai') || tz.includes('Abu_Dhabi') || tz.includes('Muscat')) return '+971'
    if (tz.includes('Riyadh')) return '+966'
    if (tz.includes('London') || tz.includes('Europe/London')) return '+44'
    if (tz.includes('Sydney') || tz.includes('Melbourne') || tz.includes('Australia')) return '+61'
    if (tz.includes('Berlin') || tz.includes('Frankfurt')) return '+49'
    if (tz.includes('Paris')) return '+33'
    if (tz.includes('Tokyo')) return '+81'
    if (tz.includes('Singapore')) return '+65'
    if (tz.includes('Hong_Kong')) return '+852'
    if (tz.includes('America') || tz.includes('US/') || tz.includes('New_York') || tz.includes('Los_Angeles') || tz.includes('Chicago')) return '+1'
  } catch {}
  return '+92' // Default to Pakistan or fallback
}

export function getCountrySpecs(code) {
  const match = COUNTRY_CODES.find((c) => c.code === code)
  return match || { code: code || '+92', country: 'Selected country', min: 8, max: 12, placeholder: '3001234567' }
}

export function getMaxDigitsForInput(countryCode, currentDigits) {
  const specs = getCountrySpecs(countryCode)
  if (countryCode === '+92') {
    return String(currentDigits || '').startsWith('0') ? 11 : 10
  }
  return specs.max
}

export function formatPhoneForCountry(countryCode, rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '')
  if (!digits) return ''
  switch (countryCode) {
    case '+92': {
      if (digits.startsWith('0')) {
        return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits
      }
      return digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits
    }
    case '+55': {
      if (digits.length <= 2) return `(${digits}`
      const ddd = digits.slice(0, 2)
      const rest = digits.slice(2)
      if (rest.length <= 4) return `(${ddd}) ${rest}`
      if (rest.length <= 8) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`
      return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`
    }
    case '+1': {
      if (digits.length <= 3) return `(${digits}`
      if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
    }
    case '+44':
      return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits
    case '+91':
      return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits
    case '+971':
    case '+966': {
      if (digits.length <= 2) return digits
      if (digits.length <= 5) return `${digits.slice(0, 2)} ${digits.slice(2)}`
      return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
    }
    default: {
      if (digits.length <= 3) return digits
      if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`
      return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
    }
  }
}

export function validatePhoneForCountry(countryCode, rawPhone) {
  const specs = getCountrySpecs(countryCode)
  const digits = String(rawPhone || '').replace(/\D/g, '')
  if (!digits) {
    return { valid: false, error: 'Phone number is required', digits, specs }
  }
  if (digits.length < specs.min || digits.length > specs.max) {
    const lenLabel = specs.min === specs.max ? `${specs.max}` : `${specs.min}-${specs.max}`
    return {
      valid: false,
      error: `Must be ${lenLabel} digits for ${specs.country} (${specs.code})`,
      digits,
      specs,
    }
  }
  if (/^(\d)\1+$/.test(digits)) {
    return {
      valid: false,
      error: `Enter a valid ${specs.country} phone number`,
      digits,
      specs,
    }
  }
  if (specs.pattern && !specs.pattern.test(digits)) {
    if (countryCode === '+92') {
      if (digits.startsWith('3') && digits.length !== 10) {
        return {
          valid: false,
          error: 'Numbers starting with 3 after +92 must be 10 digits (e.g. 300 1234567)',
          digits,
          specs,
        }
      }
      if (digits.startsWith('0') && (!digits.startsWith('03') || digits.length !== 11)) {
        return {
          valid: false,
          error: 'Numbers starting with 0 must be 11 digits starting with 03 (e.g. 0300 1234567)',
          digits,
          specs,
        }
      }
    }
    return {
      valid: false,
      error: specs.hint
        ? `Invalid ${specs.country} (${specs.code}) number — ${specs.hint}`
        : `Enter a valid ${specs.country} (${specs.code}) number (e.g. ${specs.placeholder})`,
      digits,
      specs,
    }
  }
  return { valid: true, error: '', digits, specs }
}

// Detect country code from existing full phone string
function detectCountryCode(phone) {
  if (!phone) return getDefaultCountryCode()
  const cleaned = phone.replace(/\D/g, '')

  for (const item of COUNTRY_CODES) {
    const codeDigits = item.code.replace(/\D/g, '')
    if (cleaned.startsWith(codeDigits)) {
      return item.code
    }
  }

  return getDefaultCountryCode()
}

// Sanitize text inputs
function sanitizeInput(value) {
  if (typeof value !== 'string') return value
  return value
    .replace(/</g, '')
    .replace(/>/g, '')
    .replace(/["']/g, '')
    .trim()
}

// Validate email format
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export default function BadgeInfoForm({ onSubmit, initialData = {} }) {
  // Determine initial country code and phone
  const defaultCode = initialData.countryCode || (initialData.phone ? detectCountryCode(initialData.phone) : getDefaultCountryCode())
  
  // Extract pure phone digits if phone already included a country code
  let initialRawPhone = (initialData.phone || '').replace(/\D/g, '')
  const codeDigits = defaultCode.replace(/\D/g, '')
  if (initialRawPhone.startsWith(codeDigits)) {
    initialRawPhone = initialRawPhone.slice(codeDigits.length)
  }

  const [formData, setFormData] = useState({
    fullName: initialData.fullName || '',
    company: initialData.company || '',
    jobTitle: initialData.jobTitle || '',
    email: initialData.email || '',
    phone: initialRawPhone,
    countryCode: defaultCode,
  })

  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shakeField, setShakeField] = useState(null)
  const [success, setSuccess] = useState(false)

  const activeSpecs = getCountrySpecs(formData.countryCode)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }

    if (!touched[field]) {
      setTouched((prev) => ({ ...prev, [field]: true }))
    }
  }

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    validateField(field)
  }

  const validateField = (field) => {
    const newErrors = { ...errors }

    switch (field) {
      case 'fullName':
        if (!formData.fullName.trim()) {
          newErrors.fullName = 'Full name is required'
        } else if (formData.fullName.trim().length < 2) {
          newErrors.fullName = 'Full name must be at least 2 characters'
        } else if (!/^[a-zA-Z\s.'-]+$/.test(formData.fullName.trim())) {
          newErrors.fullName = 'Please enter a valid name (letters only)'
        } else {
          delete newErrors.fullName
        }
        break

      case 'email':
        if (!formData.email.trim()) {
          newErrors.email = 'Email address is required'
        } else if (!validateEmail(formData.email.trim())) {
          newErrors.email = 'Please enter a valid email address'
        } else {
          delete newErrors.email
        }
        break

      case 'phone': {
        const phoneCheck = validatePhoneForCountry(formData.countryCode, formData.phone)
        if (!phoneCheck.valid) {
          newErrors.phone = phoneCheck.error
        } else {
          delete newErrors.phone
        }
        break
      }

      case 'company':
        if (formData.company && formData.company.trim().length < 2) {
          newErrors.company = 'Company name must be at least 2 characters'
        } else {
          delete newErrors.company
        }
        break

      case 'jobTitle':
        if (formData.jobTitle && formData.jobTitle.trim().length < 2) {
          newErrors.jobTitle = 'Job title must be at least 2 characters'
        } else {
          delete newErrors.jobTitle
        }
        break

      default:
        break
    }

    setErrors(newErrors)
    return !newErrors[field]
  }

  const validate = () => {
    const newErrors = {}

    // Full name
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters'
    } else if (!/^[a-zA-Z\s.'-]+$/.test(formData.fullName.trim())) {
      newErrors.fullName = 'Please enter a valid name (letters only)'
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!validateEmail(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Phone
    const phoneCheck = validatePhoneForCountry(formData.countryCode, formData.phone)
    if (!phoneCheck.valid) {
      newErrors.phone = phoneCheck.error
    }

    // Company & Job title
    if (formData.company && formData.company.trim().length < 2) {
      newErrors.company = 'Company name must be at least 2 characters'
    }
    if (formData.jobTitle && formData.jobTitle.trim().length < 2) {
      newErrors.jobTitle = 'Job title must be at least 2 characters'
    }

    setErrors(newErrors)
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      company: true,
      jobTitle: true,
    })

    const firstError = Object.keys(newErrors)[0]
    if (firstError) {
      setShakeField(firstError)
      setTimeout(() => setShakeField(null), 500)
    }

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!validate()) {
      return
    }

    setIsSubmitting(true)

    const fullPhone = `${formData.countryCode} ${formatPhoneForCountry(formData.countryCode, formData.phone)}`.trim()

    const sanitizedData = {
      fullName: sanitizeInput(formData.fullName),
      email: sanitizeInput(formData.email).toLowerCase(),
      company: sanitizeInput(formData.company),
      jobTitle: sanitizeInput(formData.jobTitle),
      phone: fullPhone,
      countryCode: formData.countryCode,
      rawPhone: formData.phone.replace(/\D/g, ''),
    }

    try {
      await onSubmit(sanitizedData)
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        setIsSubmitting(false)
      }, 1000)
    } catch {
      setIsSubmitting(false)
    }
  }

  const getFieldError = (field) => {
    return touched[field] && errors[field] ? errors[field] : null
  }

  const isFieldValid = (field) => {
    return touched[field] && !errors[field] && Boolean(formData[field]?.trim())
  }

  const getFieldClassName = (field) => {
    const hasError = getFieldError(field)
    const valid = isFieldValid(field)
    const isShaking = shakeField === field

    return `h-11 w-full rounded-xl border px-3.5 text-sm text-[#F5EFE6] placeholder:text-white/30 transition-[border-color,background-color,box-shadow] duration-200 outline-none ${
      hasError
        ? 'border-rose-500/80 bg-rose-500/[0.06] ring-1 ring-rose-500/30'
        : valid
          ? 'border-emerald-500/40 bg-emerald-500/[0.03] focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/20'
          : 'border-white/[0.1] bg-[#070D14]/90 hover:border-white/[0.18] focus:border-[#DF9638]/80 focus:ring-2 focus:ring-[#DF9638]/20'
    } ${isShaking ? 'animate-shake' : ''}`
  }

  const previewName = formData.fullName.trim() || 'Attendee Name'
  const previewRole = [formData.jobTitle.trim(), formData.company.trim()].filter(Boolean).join(' · ') || 'Title · Organization'

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
    >
      {/* Subtle Live Credential Preview */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0E1A26] via-[#0B141F] to-[#070D14] p-4 sm:p-5">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#DF9638]/60 to-transparent" />
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DF9638]">
              Encore Credential Preview
            </p>
            <p className="mt-1.5 truncate font-display text-lg font-semibold tracking-tight text-white">
              {previewName}
            </p>
            <p className="mt-0.5 truncate text-xs text-white/55">
              {previewRole}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
            <span className="rounded-md border border-[#E5DAC8]/20 bg-[#E5DAC8]/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#E5DAC8]">
              Official Pass
            </span>
            {formData.phone && validatePhoneForCountry(formData.countryCode, formData.phone).valid && (
              <span className="text-[10px] font-medium text-white/40 tabular-nums">
                {formData.countryCode} {formatPhoneForCountry(formData.countryCode, formData.phone)}
              </span>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span className="text-xs font-semibold">Badge details confirmed. Continuing to payment...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label htmlFor="badge-full-name" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#E5DAC8]/90">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#DF9638]" strokeWidth={1.75} aria-hidden="true" />
              Full name <span className="text-rose-400">*</span>
            </span>
            {isFieldValid('fullName') && <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
          </label>
          <motion.input
            id="badge-full-name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(getFieldError('fullName'))}
            aria-describedby={getFieldError('fullName') ? 'badge-full-name-error' : undefined}
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            placeholder="Usman Ghani"
            animate={shakeField === 'fullName' ? { x: [0, -8, 8, -8, 8, 0] } : {}}
            transition={{ duration: 0.35 }}
            className={getFieldClassName('fullName')}
          />
          <AnimatePresence>
            {getFieldError('fullName') && (
              <motion.p
                id="badge-full-name-error"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-400"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                {getFieldError('fullName')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="badge-email" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#E5DAC8]/90">
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#DF9638]" strokeWidth={1.75} aria-hidden="true" />
              Email address <span className="text-rose-400">*</span>
            </span>
            {isFieldValid('email') && <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
          </label>
          <motion.input
            id="badge-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(getFieldError('email'))}
            aria-describedby={getFieldError('email') ? 'badge-email-error' : undefined}
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            placeholder="you@company.com"
            animate={shakeField === 'email' ? { x: [0, -8, 8, -8, 8, 0] } : {}}
            transition={{ duration: 0.35 }}
            className={getFieldClassName('email')}
          />
          <AnimatePresence>
            {getFieldError('email') && (
              <motion.p
                id="badge-email-error"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-400"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                {getFieldError('email')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Company */}
        <div>
          <label htmlFor="badge-company" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#E5DAC8]/90">
            <span className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#DF9638]" strokeWidth={1.75} aria-hidden="true" />
              Company or organization
            </span>
            {isFieldValid('company') && <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
          </label>
          <motion.input
            id="badge-company"
            type="text"
            autoComplete="organization"
            aria-invalid={Boolean(getFieldError('company'))}
            aria-describedby={getFieldError('company') ? 'badge-company-error' : undefined}
            value={formData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            onBlur={() => handleBlur('company')}
            placeholder="Optional"
            animate={shakeField === 'company' ? { x: [0, -8, 8, -8, 8, 0] } : {}}
            transition={{ duration: 0.35 }}
            className={getFieldClassName('company')}
          />
          <AnimatePresence>
            {getFieldError('company') && (
              <motion.p
                id="badge-company-error"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-400"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                {getFieldError('company')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Job Title */}
        <div>
          <label htmlFor="badge-job-title" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#E5DAC8]/90">
            <span className="flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-[#DF9638]" strokeWidth={1.75} aria-hidden="true" />
              Job title
            </span>
            {isFieldValid('jobTitle') && <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
          </label>
          <motion.input
            id="badge-job-title"
            type="text"
            autoComplete="organization-title"
            aria-invalid={Boolean(getFieldError('jobTitle'))}
            aria-describedby={getFieldError('jobTitle') ? 'badge-job-title-error' : undefined}
            value={formData.jobTitle}
            onChange={(e) => handleChange('jobTitle', e.target.value)}
            onBlur={() => handleBlur('jobTitle')}
            placeholder="Optional"
            animate={shakeField === 'jobTitle' ? { x: [0, -8, 8, -8, 8, 0] } : {}}
            transition={{ duration: 0.35 }}
            className={getFieldClassName('jobTitle')}
          />
          <AnimatePresence>
            {getFieldError('jobTitle') && (
              <motion.p
                id="badge-job-title-error"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-400"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                {getFieldError('jobTitle')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Phone Number - Strictly Numbers Only with Country Code */}
      <div>
        <label htmlFor="badge-phone" className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#E5DAC8]/90">
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#DF9638]" strokeWidth={1.75} aria-hidden="true" />
            Phone number <span className="text-rose-400">*</span>
          </span>
          <span className="text-[11px] text-white/40 tabular-nums">
            {activeSpecs.min === activeSpecs.max ? `${activeSpecs.max} digits` : `${activeSpecs.min}-${activeSpecs.max} digits`}
          </span>
        </label>
        <div className="flex items-center gap-2.5">
          {/* Country Code Select */}
          <div className="relative w-36 shrink-0 sm:w-40">
            <select
              aria-label="Country dial code"
              value={formData.countryCode}
              onChange={(e) => {
                const nextCode = e.target.value
                const nextSpecs = getCountrySpecs(nextCode)
                const currentDigits = formData.phone.replace(/\D/g, '').slice(0, nextSpecs.max)
                setFormData((prev) => ({
                  ...prev,
                  countryCode: nextCode,
                  phone: currentDigits,
                }))
                if (touched.phone || currentDigits) {
                  const check = validatePhoneForCountry(nextCode, currentDigits)
                  setTouched((prev) => ({ ...prev, phone: true }))
                  setErrors((prev) => {
                    const next = { ...prev }
                    if (check.valid) delete next.phone
                    else next.phone = check.error
                    return next
                  })
                }
              }}
              style={{ colorScheme: 'dark', backgroundColor: '#070D14', color: '#E5DAC8' }}
              className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#070D14] px-3 text-xs font-medium text-[#E5DAC8] outline-none transition-[border-color,box-shadow] duration-200 hover:border-white/[0.18] focus:border-[#DF9638]/80 focus:ring-2 focus:ring-[#DF9638]/20"
            >
              {COUNTRY_CODES.map(({ code, country, flag }) => (
                <option key={code} value={code} className="bg-[#0E1A26] text-white py-1">
                  {flag} {code} ({country})
                </option>
              ))}
            </select>
          </div>

          {/* Strict Numeric Phone Input */}
          <div className="relative min-w-0 flex-1">
            <motion.input
              id="badge-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              aria-invalid={Boolean(getFieldError('phone'))}
              aria-describedby={getFieldError('phone') ? 'badge-phone-error' : undefined}
              value={formatPhoneForCountry(formData.countryCode, formData.phone)}
              placeholder={activeSpecs.placeholder}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && e.currentTarget.selectionStart === e.currentTarget.value.length && /\D$/.test(e.currentTarget.value)) {
                  e.preventDefault()
                  handleChange('phone', formData.phone.slice(0, -1))
                  return
                }
                const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter']
                if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return
                if (!/^[0-9]$/.test(e.key)) {
                  e.preventDefault()
                }
              }}
              onChange={(e) => {
                const rawDigits = e.target.value.replace(/\D/g, '')
                const maxDigits = getMaxDigitsForInput(formData.countryCode, rawDigits)
                handleChange('phone', rawDigits.slice(0, maxDigits))
              }}
              onBlur={() => handleBlur('phone')}
              animate={shakeField === 'phone' ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              transition={{ duration: 0.35 }}
              className={`${getFieldClassName('phone')} tabular-nums`}
            />
          </div>
        </div>

        <AnimatePresence>
          {getFieldError('phone') && (
            <motion.p
              id="badge-phone-error"
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
              {getFieldError('phone')}
            </motion.p>
          )}
        </AnimatePresence>

        {formData.phone && validatePhoneForCountry(formData.countryCode, formData.phone).valid && (
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-emerald-400 tabular-nums">
            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Verified format: {formData.countryCode} {formatPhoneForCountry(formData.countryCode, formData.phone)}</span>
          </p>
        )}
      </div>

      {/* Security note + Submit CTA */}
      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting || success}
          aria-busy={isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#E5DAC8] px-6 font-display text-sm font-semibold text-[#070D14] shadow-md transition-[background-color,transform,opacity] duration-150 hover:bg-[#F2E8D8] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF9638] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <span
                className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#070D14]/30 border-t-[#070D14]"
                aria-hidden="true"
              />
              <span>Saving badge details...</span>
            </>
          ) : success ? (
            <>
              <Check className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
              <span>Information saved</span>
            </>
          ) : (
            <>
              <span>Continue to payment</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/40">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#DF9638]/70" aria-hidden="true" />
          <span>Printed on your official QR pass for venue check-in</span>
        </p>
      </div>
    </motion.form>
  )
}
