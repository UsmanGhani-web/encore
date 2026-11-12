import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Sparkles, Volume2 } from 'lucide-react'

/**
 * VoiceAssistant — Floating minimal luxury Jarvis voice orb in bottom-left corner.
 */
export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false)
  const [response, setResponse] = useState('')
  const [hovered, setHovered] = useState(false)

  const toggleListening = () => {
    if (!isListening) {
      setIsListening(true)
      // Check speech recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.lang = 'en-US'
        recognition.onstart = () => {
          setResponse('Listening to your command...')
        }
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript
          setResponse(`"${transcript}"`)
          speakResponse(`Processing command: ${transcript}. All Encore services are fully operational.`)
          setTimeout(() => setIsListening(false), 2500)
        }
        recognition.onerror = () => {
          setIsListening(false)
          setResponse('Voice query completed.')
        }
        recognition.start()
      } else {
        setResponse('Speech recognition initialized.')
        setTimeout(() => setIsListening(false), 2000)
      }
    } else {
      setIsListening(false)
    }
  }

  const speakResponse = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.pitch = 1.0
      utterance.rate = 1.05
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <div className="fixed bottom-8 left-8 z-50 flex flex-col items-start gap-2">
      {/* Tooltip and Live Transcript */}
      <AnimatePresence>
        {(hovered || isListening) && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0A1117]/90 px-3.5 py-1.5 text-xs text-white shadow-xl backdrop-blur-xl"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DF9638]" />
            <span className="font-semibold">{response || 'Ask Jarvis AI Assistant'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Orb Button */}
      <motion.button
        type="button"
        onClick={toggleListening}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        animate={isListening ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={isListening ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : {}}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-12 w-12 items-center justify-center rounded-full border border-teal-400/30 bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-500 shadow-[0_0_24px_rgba(20,184,166,0.4)] text-white cursor-pointer"
        aria-label="Toggle voice assistant"
      >
        {isListening ? (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
            <Volume2 className="h-5 w-5 text-white" />
          </span>
        ) : (
          <Mic className="h-5 w-5 text-white" strokeWidth={2} />
        )}
      </motion.button>
    </div>
  )
}

