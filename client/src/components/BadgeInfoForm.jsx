import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Building2, Briefcase, Mail, Phone, Check, AlertCircle, Globe } from 'lucide-react'

// Country codes with flags and dial codes
const COUNTRY_CODES = [
  { code: '+1', country: 'US/CA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+92', country: 'Pakistan', flag: '🇵🇰' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+254', country: 'Kenya', flag: '🇰🇪' },
  { code: '+20', country: 'Egypt', flag: '🇪🇬' },
  { code: '+90', country: 'Turkey', flag: '🇹🇷' },
  { code: '+7', country: 'Russia', flag: '🇷🇺' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪' },
  { code: '+47', country: 'Norway', flag: '🇳🇴' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰' },
  { code: '+358', country: 'Finland', flag: '🇫🇮' },
  { code: '+48', country: 'Poland', flag: '🇵🇱' },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿' },
  { code: '+36', country: 'Hungary', flag: '🇭🇺' },
  { code: '+40', country: 'Romania', flag: '🇷🇴' },
  { code: '+380', country: 'Ukraine', flag: '🇺🇦' },
]

// Detect country code from phone number
function detectCountryCode(phone) {
  if (!phone) return '+1'
  const cleaned = phone.replace(/\D/g, '')
  
  // Try to match country code
  for (const { code } of COUNTRY_CODES) {
    const codeDigits = code.replace(/\D/g, '')
    if (cleaned.startsWith(codeDigits)) {
      return code
    }
  }
  
  // Default based on length
  if (cleaned.length === 10) return '+1' // US/CA
  if (cleaned.length === 11 && cleaned.startsWith('0')) return '+92' // Pakistan mobile
  if (cleaned.length === 11 && !cleaned.startsWith('0')) return '+1' // US with country code
  if (cleaned.length === 12) return '+44' // UK
  if (cleaned.length === 13) return '+91' // India
  
  return '+1' // Default
}

// Sanitize input to prevent XSS
function sanitizeInput(value) {
  if (typeof value !== 'string') return value
  return value
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
}

// Validate email
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// Validate phone number
function validatePhone(phone) {
  if (!phone) return true // Phone is optional
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length >= 10 && cleaned.length <= 15
}

// Format phone number
function formatPhoneNumber(phone) {
  const cleaned = phone.replace(/\D/g, '')
  const countryCode = detectCountryCode(phone)
  const codeDigits = countryCode.replace(/\D/g, '')
  
  if (cleaned.startsWith(codeDigits)) {
    const number = cleaned.slice(codeDigits.length)
    return `${countryCode} ${number}`
  }
  return phone
}

export default function BadgeInfoForm({ onSubmit, initialData = {} }) {
  const [formData, setFormData] = useState({
    fullName: initialData.fullName || '',
    company: initialData.company || '',
    jobTitle: initialData.jobTitle || '',
    email: initialData.email || '',
    phone: initialData.phone || '',
    countryCode: initialData.countryCode || detectCountryCode(initialData.phone || ''),
    ...initialData,
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shakeField, setShakeField] = useState(null)
  const [success, setSuccess] = useState(false)

  // Auto-detect country code when phone changes
  useEffect(() => {
    if (formData.phone && !formData.countryCode) {
      const detected = detectCountryCode(formData.phone)
      setFormData(prev => ({ ...prev, countryCode: detected }))
    }
  }, [formData.phone])

  const handleChange = (field, value) => {
    // Sanitize input on change
    const sanitized = sanitizeInput(value)
    setFormData(prev => ({ ...prev, [field]: sanitized }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
    
    // Mark as touched
    if (!touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }))
    }
  }

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    validateField(field)
  }

  const validateField = (field) => {
    const newErrors = { ...errors }
    
    switch (field) {
      case 'fullName':
        if (!formData.fullName.trim()) {
          newErrors.fullName = 'Full name is required'
        } else if (formData.fullName.trim().length < 2) {
          newErrors.fullName = 'Name must be at least 2 characters'
        } else {
          delete newErrors.fullName
        }
        break
      case 'email':
        if (!formData.email.trim()) {
          newErrors.email = 'Email is required'
        } else if (!validateEmail(formData.email)) {
          newErrors.email = 'Please enter a valid email address'
        } else {
          delete newErrors.email
        }
        break
      case 'phone':
        if (formData.phone && !validatePhone(formData.phone)) {
          newErrors.phone = 'Please enter a valid phone number (10-15 digits)'
        } else {
          delete newErrors.phone
        }
        break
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
    
    // Full name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters'
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    
    // Phone validation (optional but must be valid if provided)
    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number (10-15 digits)'
    }
    
    // Company validation (optional)
    if (formData.company && formData.company.trim().length < 2) {
      newErrors.company = 'Company name must be at least 2 characters'
    }
    
    // Job title validation (optional)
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
    
    // Shake the first field with error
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
    
    // Sanitize all data before submit
    const sanitizedData = Object.keys(formData).reduce((acc, key) => {
      acc[key] = sanitizeInput(formData[key])
      return acc
    }, {})
    
    // Format phone number with country code
    if (sanitizedData.phone) {
      sanitizedData.phone = formatPhoneNumber(sanitizedData.phone)
    }
    
    try {
      await onSubmit(sanitizedData)
      setSuccess(true)
      // Reset form after success
      setTimeout(() => {
        setSuccess(false)
        setIsSubmitting(false)
      }, 1000)
    } catch (error) {
      setIsSubmitting(false)
    }
  }

  const getFieldError = (field) => {
    return touched[field] && errors[field] ? errors[field] : null
  }

  const getFieldClassName = (field) => {
    const hasError = getFieldError(field)
    const isShaking = shakeField === field
    
    return `w-full rounded-xl border bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-white/30 transition-all duration-200 focus:outline-none focus:ring-2 ${
      hasError 
        ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' 
        : 'border-white/10 focus:border-[#DF9638]/50 focus:ring-[#DF9638]/20'
    } ${isShaking ? 'animate-shake' : ''}`
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {/* Success Animation */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 p-3 text-emerald-400"
          >
            <Check className="h-5 w-5" />
            <span className="font-semibold">Information saved successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/70">
            <User className="mr-1 inline h-3.5 w-3.5" />
            Full Name *
          </label>
          <motion.input
            type="text"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            placeholder="John Doe"
            animate={shakeField === 'fullName' ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={getFieldClassName('fullName')}
          />
          <AnimatePresence>
            {getFieldError('fullName') && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-1 flex items-center gap-1 text-xs text-rose-400"
              >
                <AlertCircle className="h-3 w-3" />
                {getFieldError('fullName')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/70">
            <Mail className="mr-1 inline h-3.5 w-3.5" />
            Email *
          </label>
          <motion.input
            type="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            placeholder="john@example.com"
            animate={shakeField === 'email' ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={getFieldClassName('email')}
          />
          <AnimatePresence>
            {getFieldError('email') && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-1 flex items-center gap-1 text-xs text-rose-400"
              >
                <AlertCircle className="h-3 w-3" />
                {getFieldError('email')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/70">
            <Building2 className="mr-1 inline h-3.5 w-3.5" />
            Company / Organization
          </label>
          <motion.input
            type="text"
            value={formData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            onBlur={() => handleBlur('company')}
            placeholder="Acme Corp"
            animate={shakeField === 'company' ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={getFieldClassName('company')}
          />
          <AnimatePresence>
            {getFieldError('company') && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-1 flex items-center gap-1 text-xs text-rose-400"
              >
                <AlertCircle className="h-3 w-3" />
                {getFieldError('company')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/70">
            <Briefcase className="mr-1 inline h-3.5 w-3.5" />
            Job Title
          </label>
          <motion.input
            type="text"
            value={formData.jobTitle}
            onChange={(e) => handleChange('jobTitle', e.target.value)}
            onBlur={() => handleBlur('jobTitle')}
            placeholder="Software Engineer"
            animate={shakeField === 'jobTitle' ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={getFieldClassName('jobTitle')}
          />
          <AnimatePresence>
            {getFieldError('jobTitle') && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-1 flex items-center gap-1 text-xs text-rose-400"
              >
                <AlertCircle className="h-3 w-3" />
                {getFieldError('jobTitle')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-white/70">
          <Phone className="mr-1 inline h-3.5 w-3.5" />
          Phone Number
        </label>
        <div className="flex items-center gap-2">
          <div className="relative w-32 shrink-0">
            <select
              value={formData.countryCode}
              onChange={(e) => handleChange('countryCode', e.target.value)}
              style={{ colorScheme: 'dark', backgroundColor: '#0A131F', color: '#E5DAC8' }}
              className="w-full rounded-xl border border-white/10 bg-[#0A131F] px-2.5 py-2.5 text-xs text-[#E5DAC8] focus:border-[#DF9638]/50 focus:outline-none focus:ring-2 focus:ring-[#DF9638]/20"
            >
              {COUNTRY_CODES.map(({ code, country, flag }) => (
                <option key={code} value={code} className="bg-[#1a1a1a]">
                  {flag} {code} ({country})
                </option>
              ))}
            </select>
          </div>
          <motion.input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            placeholder="555 123 4567"
            animate={shakeField === 'phone' ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={`${getFieldClassName('phone')} flex-1 min-w-0`}
          />
        </div>
        <AnimatePresence>
          {getFieldError('phone') && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-1 flex items-center gap-1 text-xs text-rose-400"
            >
              <AlertCircle className="h-3 w-3" />
              {getFieldError('phone')}
            </motion.p>
          )}
        </AnimatePresence>
        {formData.phone && !getFieldError('phone') && (
          <p className="mt-1 text-xs text-emerald-400">
            ✓ {formData.countryCode} {formData.phone}
          </p>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={isSubmitting || success}
        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DF9638] to-[#C88A48] px-6 py-3 text-sm font-bold text-[#070D14] shadow-lg transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-4 w-4 border-2 border-[#070D14] border-t-transparent rounded-full"
            />
            Processing...
          </>
        ) : success ? (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <Check className="h-4 w-4" />
            </motion.div>
            Success!
          </>
        ) : (
          <>
            <Check className="h-4 w-4" />
            Continue to Payment
          </>
        )}
      </motion.button>
    </motion.form>
  )
}
