import { forwardRef, useState } from 'react'
import { motion } from 'framer-motion'
import { sanitizeInput, validateEmail, validatePhone, validateRequired, shakeAnimation } from '@/utils/validation'
import { cn } from '@/lib/utils'

const FormInput = forwardRef(({
  type = 'text',
  label,
  placeholder,
  required = false,
  validate = null,
  className,
  ...props
}, ref) => {
  const [error, setError] = useState('')
  const [touched, setTouched] = useState(false)

  const handleChange = (e) => {
    const value = e.target.value
    const sanitized = sanitizeInput(value)
    e.target.value = sanitized

    if (touched && validate) {
      const isValid = validate(sanitized)
      setError(isValid ? '' : 'Invalid input')
    }
  }

  const handleBlur = (e) => {
    setTouched(true)
    const value = e.target.value

    if (required && !validateRequired(value)) {
      setError('This field is required')
      return
    }

    if (validate && value) {
      const isValid = validate(value)
      setError(isValid ? '' : 'Invalid input')
    }
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="text-xs font-semibold text-white/70">
          {label}
          {required && <span className="text-rose-400 ml-1">*</span>}
        </label>
      )}
      <motion.input
        ref={ref}
        type={type}
        placeholder={placeholder}
        required={required}
        onChange={handleChange}
        onBlur={handleBlur}
        animate={error ? shakeAnimation() : {}}
        className={cn(
          'w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 transition-all',
          'focus:border-[#C88A48]/50 focus:bg-white/[0.07] focus:outline-none',
          error && 'border-rose-400/50 bg-rose-400/5'
        )}
        {...props}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] text-rose-300"
        >
          {error}
        </motion.p>
      )}
    </div>
  )
})

FormInput.displayName = 'FormInput'

export { FormInput }
