import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Phone, User, Briefcase, Building2, CheckCircle2, ArrowRight } from 'lucide-react'
import Button from '@/components/common/Button'

const countryCodes = [
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'UAE', code: '+971', flag: '🇦🇪' },
  { name: 'Pakistan', code: '+92', flag: '🇵🇰' },
  { name: 'Bangladesh', code: '+880', flag: '🇧🇩' },
  { name: 'Canada', code: '+1', flag: '🇨🇦' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
]

export default function PassRegistrationModal({ open, onClose, onSuccess, event }) {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    countryCode: '+91',
    designation: '',
    companyName: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [shakeField, setShakeField] = useState(null)

  const validateStep = useCallback((currentStep) => {
    const newErrors = {}
    if (currentStep === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required'
      if (!formData.email.trim()) newErrors.email = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email address'
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
      else if (!/^[0-9]{10,15}$/.test(formData.phone)) newErrors.phone = 'Invalid phone number'
    }
    if (currentStep === 2) {
      if (!formData.designation.trim()) newErrors.designation = 'Designation is required'
      if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required'
    }
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.keys(newErrors)[0]
      setShakeField(firstError)
      setTimeout(() => setShakeField(null), 600)
      return false
    }
    return true
  }, [formData])

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 3) setStep((s) => s + 1)
      else {
        setSubmitting(true)
        setTimeout(() => {
          setSubmitting(false)
          onSuccess?.({ ...formData, event })
          onClose()
        }, 800)
      }
    }
  }

  const handlePrev = () => {
    if (step > 1) setStep((s) => s - 1)
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1E1E24]/95 backdrop-blur-xl p-0 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-lg font-bold text-white">Event Pass Registration</h3>
                <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-white/50">Step {step} of 3 · Complete your details to receive your official pass</p>
              <div className="mt-3 h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                <motion.div className="h-full bg-[#DF9638] rounded-full" animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.3 }} />
              </div>
            </div>

            <div className="p-6 space-y-6">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-white/40" strokeWidth={1.75} />
                      <input
                        autoFocus
                        value={formData.fullName}
                        onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="John Doe"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] transition-all ${errors.fullName ? 'border-red-500 shake-error' : ''}`}
                      />
                    </div>
                    {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-white/40" strokeWidth={1.75} />
                        <input
                          value={formData.email}
                          onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                          placeholder="john@example.com"
                          className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] transition-all ${errors.email ? 'border-red-500 shake-error' : ''}`}
                        />
                      </div>
                      {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Phone</label>
                      <div className="relative">
                        <select
                          value={formData.countryCode}
                          onChange={(e) => setFormData((p) => ({ ...p, countryCode: e.target.value }))}
                          style={{ colorScheme: 'dark', backgroundColor: '#0A131F', color: '#E5DAC8' }}
                          className="pl-3 pr-10 py-3 rounded-xl bg-[#0A131F] border border-white/10 text-[#E5DAC8] focus:outline-none focus:border-[#DF9638] transition-all"
                        >
                          {countryCodes.map((c) => (
                            <option key={`${c.code}-${c.name}`} value={c.code}>
                              {c.flag} {c.name} ({c.code})
                            </option>
                          ))}
                        </select>
                        <Phone className="absolute left-1 top-2 h-4 w-4 text-white/40" strokeWidth={1.75} />
                        <input
                          value={formData.phone}
                          onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value.replace(/[^0-9]/g, '') }))}
                          placeholder="9876543210"
                          className={`pl-12 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] transition-all ${errors.phone ? 'border-red-500 shake-error' : ''}`}
                        />
                      </div>
                      {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Designation / Role</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3 h-4 w-4 text-white/40" strokeWidth={1.75} />
                      <input
                        autoFocus
                        value={formData.designation}
                        onChange={(e) => setFormData((p) => ({ ...p, designation: e.target.value }))}
                        placeholder="e.g. Product Manager"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] transition-all ${errors.designation ? 'border-red-500 shake-error' : ''}`}
                      />
                    </div>
                    {errors.designation && <p className="mt-1 text-xs text-red-400">{errors.designation}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-1.5">Company Name</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-white/40" strokeWidth={1.75} />
                      <input
                        value={formData.companyName}
                        onChange={(e) => setFormData((p) => ({ ...p, companyName: e.target.value }))}
                        placeholder="e.g. Acme Corp"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:border-[#DF9638] focus:ring-1 focus:ring-[#DF9638] transition-all ${errors.companyName ? 'border-red-500 shake-error' : ''}`}
                      />
                    </div>
                    {errors.companyName && <p className="mt-1 text-xs text-red-400">{errors.companyName}</p>}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    {[
                      { label: 'Full Name', value: formData.fullName },
                      { label: 'Email', value: formData.email },
                      { label: 'Phone', value: `${formData.countryCode} ${formData.phone}` },
                      { label: 'Designation', value: formData.designation },
                      { label: 'Company', value: formData.companyName },
                      { label: 'Event', value: event?.title || 'Encore Event' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b border-white/10">
                        <span className="text-sm text-white/50">{item.label}</span>
                        <span className="text-sm font-medium text-white">{item.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-xs text-white/60 mb-3">Confirm registration to generate your official attendee pass.</p>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="p-6 border-t border-white/10">
              {step === 3 ? (
                <div className="space-y-3">
                  <button
                    onClick={handleNext}
                    disabled={submitting}
                    className="w-full py-4 rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-sm transition-all hover:bg-[#E5DAC8] shadow-[0_0_25px_rgba(223,150,56,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <ArrowRight className="h-4 w-4 animate-spin" /> Confirming…
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" /> Confirm & Register
                      </>
                    )}
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full py-3 rounded-xl border border-white/10 bg-white/[0.05] text-white font-semibold text-sm transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex justify-between">
                  {step > 1 && (
                    <button
                      onClick={handlePrev}
                      className="flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Back
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    disabled={submitting}
                    className="flex h-10 items-center justify-center rounded-xl bg-[#DF9638] text-[#070D14] font-bold text-sm px-6 transition-all hover:bg-[#E5DAC8] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {step === 2 ? 'Next' : 'Next Step'} <ArrowRight className="h-4 w-4 ml-1.5" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}