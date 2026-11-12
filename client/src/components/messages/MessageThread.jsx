import { useEffect, useRef, useState, useCallback } from 'react'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { timeAgo } from '@/lib/format'
import Avatar from '@/components/common/Avatar'
import Button from '@/components/common/Button'
import { LoadingState, EmptyState } from '@/components/common/AsyncState'
import { MessageSquare, Send, ShieldCheck, Sparkles, Building2, Calendar } from 'lucide-react'
import clsx from 'clsx'

export default function MessageThread({ eventId, exhibitorId, threadInfo, onSent }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState(null)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { messages: data } = await api.get(`/messages/${eventId}/${exhibitorId}`)
      setMessages(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load this conversation')
    }
  }, [eventId, exhibitorId])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages])

  async function handleSend(e) {
    if (e) e.preventDefault()
    if (!body.trim() || sending) return
    setSending(true)
    setError('')
    try {
      await api.post(`/messages/${eventId}/${exhibitorId}`, { body: body.trim() })
      setBody('')
      await load()
      onSent?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send message')
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const currentUserId = user?.id || user?._id

  return (
    <div className="flex h-full flex-col bg-[#08111A]/95 text-white">
      {/* Thread Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0E1A26]/80 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar
            name={threadInfo?.exhibitorName || 'Exhibitor'}
            src={threadInfo?.exhibitorAvatar}
            size="md"
            className="ring-2 ring-[#DF9638]/40"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-display text-sm font-bold text-white sm:text-base">
                {threadInfo?.exhibitorCompany || threadInfo?.exhibitorName || 'Exhibitor Portal'}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-white/50">
              {threadInfo?.exhibitorCompany && threadInfo?.exhibitorName && (
                <span>Rep: {threadInfo.exhibitorName}</span>
              )}
              {threadInfo?.eventTitle && (
                <>
                  <span className="text-white/20">•</span>
                  <span className="truncate text-[#E5DAC8] font-medium flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {threadInfo.eventTitle}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-white/40">
          <ShieldCheck className="h-4 w-4 text-[#DF9638]" />
          <span>Encrypted Direct Channel</span>
        </div>
      </div>

      {/* Message Feed Canvas */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages === null && !error && <LoadingState />}
        {messages && messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center p-8 text-white/40">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#DF9638] mb-3 shadow-lg">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h4 className="font-display text-base font-semibold text-white">Direct Channel Open</h4>
            <p className="mt-1 text-xs text-white/50 max-w-sm">
              Send announcements, booth specifications, or scheduling updates directly to this exhibitor.
            </p>
          </div>
        )}

        {messages?.map((m) => {
          const mine = String(m.sender?._id ?? m.sender) === String(currentUserId)
          return (
            <div
              key={m._id}
              className={clsx('flex items-end gap-2.5', mine ? 'justify-end' : 'justify-start')}
            >
              {!mine && (
                <Avatar
                  name={m.sender?.name || threadInfo?.exhibitorName || 'Exhibitor'}
                  src={m.sender?.avatar || threadInfo?.exhibitorAvatar}
                  size="sm"
                  className="shrink-0 mb-1"
                />
              )}

              <div
                className={clsx(
                  'max-w-[78%] sm:max-w-[68%] rounded-2xl px-4 py-3 text-sm shadow-lg leading-relaxed',
                  mine
                    ? 'rounded-br-sm bg-gradient-to-r from-[#DF9638] to-[#C8822B] text-[#070D14] font-medium'
                    : 'rounded-bl-sm border border-white/[0.1] bg-white/[0.07] text-white/95 backdrop-blur-md'
                )}
              >
                {!mine && m.sender?.name && (
                  <p className="text-[11px] font-bold text-[#E5DAC8] mb-1">
                    {m.sender.name}
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p
                  className={clsx(
                    'mt-1.5 text-[10px] font-mono',
                    mine ? 'text-[#070D14]/70 text-right' : 'text-white/40'
                  )}
                >
                  {timeAgo(m.createdAt)}
                </p>
              </div>

              {mine && (
                <Avatar
                  name={user?.name || 'You'}
                  src={user?.avatar}
                  size="sm"
                  className="shrink-0 mb-1"
                />
              )}
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Tray with safe padding away from floating widgets */}
      <div className="shrink-0 border-t border-white/[0.08] bg-[#0E1A26]/90 p-4 sm:p-5 backdrop-blur-md">
        <form onSubmit={handleSend} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <textarea
              rows={1}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a message… (Press Enter to send, Shift+Enter for new line)"
              className="w-full resize-none rounded-2xl border border-white/15 bg-white/[0.05] py-3.5 pl-4 pr-12 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#DF9638] focus:bg-white/[0.08] focus:ring-1 focus:ring-[#DF9638]/50"
            />
          </div>

          <button
            type="submit"
            disabled={!body.trim() || sending}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#E5DAC8] px-5 text-sm font-bold text-[#070D14] shadow-lg transition hover:bg-[#F2E8D8] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span>{sending ? 'Sending…' : 'Send'}</span>
            <Send className="h-4 w-4" />
          </button>
        </form>
        {error && <p className="mt-2 text-xs font-medium text-rose-400">{error}</p>}
      </div>
    </div>
  )
}
