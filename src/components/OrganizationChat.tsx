import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, ExternalLink, LoaderCircle, MessageCircle, Mic, MicOff, Phone, PhoneOff, Send, Square, Trash2, Video, X } from 'lucide-react';
import { UserAccount } from '../types';
import { ChatMessage, clearChatMessages, sendChatMessage, subscribeToChatMessages } from '../lib/chatService';

interface OrganizationChatProps {
  currentUser: UserAccount;
  accentColor?: string;
}

export default function OrganizationChat({ currentUser, accentColor = '#06b6d4' }: OrganizationChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [inAudioCall, setInAudioCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const callStreamRef = useRef<MediaStream | null>(null);

  const handleStartVideoCall = async () => {
    const roomId = `ceo-dashboard-${Date.now().toString(36)}`;
    const callUrl = `https://meet.jit.si/${roomId}`;
    setIsSending(true);
    try {
      await sendChatMessage({
        senderEmail: currentUser.email,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: `📹 Started a live video call room`,
        callUrl,
      });
      window.open(callUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start video call.');
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleAudioCall = async () => {
    if (inAudioCall) {
      callStreamRef.current?.getTracks().forEach((t) => t.stop());
      callStreamRef.current = null;
      setInAudioCall(false);
      setIsMuted(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      callStreamRef.current = stream;
      setInAudioCall(true);
      setIsMuted(false);
      await sendChatMessage({
        senderEmail: currentUser.email,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: `📞 Joined live audio call`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Microphone access denied for audio call.');
    }
  };

  const handleToggleMute = () => {
    if (!callStreamRef.current) return;
    const nextMuted = !isMuted;
    callStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setIsMuted(nextMuted);
  };

  const startRecording = async () => {
    setError(null);
    setStatus(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      const startTime = Date.now();
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          setIsSending(true);
          try {
            await sendChatMessage({
              senderEmail: currentUser.email,
              senderName: currentUser.name,
              senderRole: currentUser.role,
              text: `🎤 Voice note (${duration}s)`,
              audioUrl: base64Audio,
              audioDuration: duration,
            });
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to send voice note.');
          } finally {
            setIsSending(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  useEffect(() => subscribeToChatMessages(
    (nextMessages) => {
      setMessages(nextMessages);
      setIsLoading(false);
      setError(null);
    },
    (subscriptionError) => {
      setIsLoading(false);
      setError(`Unable to load chat messages: ${subscriptionError.message}`);
    }
  ), []);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSending || isClearing) return;

    setIsSending(true);
    setError(null);
    try {
      await sendChatMessage({
        senderEmail: currentUser.email,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text
      });
      setDraft('');
    } catch (sendError) {
      const details = sendError instanceof Error ? sendError.message : 'Unknown error';
      setError(`Unable to send message: ${details}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = async () => {
    const confirmed = window.confirm(
      'Clear all organization chat messages for everyone? This action cannot be undone.'
    );
    if (!confirmed || isClearing || isSending) return;

    setIsClearing(true);
    setError(null);
    setStatus(null);
    try {
      const deletedCount = await clearChatMessages();
      setStatus(deletedCount > 0 ? 'Chat cleared for everyone.' : 'There were no messages to clear.');
    } catch (clearError) {
      const details = clearError instanceof Error ? clearError.message : 'Unknown error';
      setError(`Unable to clear chat messages: ${details}`);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] font-sans">
      {isOpen && (
        <section
          aria-label="Organization chat"
          className="mb-3 flex h-[min(34rem,calc(100vh-7rem))] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0B0F19] shadow-2xl shadow-black/50"
        >
          <header className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100">Organization Chat</h2>
              <p className="text-[11px] text-slate-400">Messages shared with dashboard users</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleAudioCall}
                disabled={isLoading || isClearing}
                aria-label={inAudioCall ? 'End audio call' : 'Start audio call'}
                title={inAudioCall ? 'End audio call' : 'Start built-in audio call'}
                className={`rounded-lg p-2 transition ${
                  inAudioCall
                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                    : 'text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {inAudioCall ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleStartVideoCall}
                disabled={isLoading || isSending || isClearing}
                aria-label="Start instant video call"
                title="Start instant video call room"
                className="rounded-lg p-2 text-sky-400 transition hover:bg-sky-500/10"
              >
                <Video className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                disabled={isLoading || isSending || isClearing || messages.length === 0}
                aria-label="Clear chat for everyone"
                title="Clear chat for everyone"
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isClearing
                  ? <LoaderCircle className="h-4 w-4 animate-spin" />
                  : <Trash2 className="h-4 w-4" />}
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close organization chat"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {inAudioCall && (
            <div className="flex items-center justify-between border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
              <span className="flex items-center gap-2 font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Audio Call Active
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 flex items-center gap-1"
                >
                  {isMuted ? <MicOff className="h-3 w-3 text-rose-400" /> : <Mic className="h-3 w-3 text-emerald-400" />}
                  {isMuted ? 'Unmute' : 'Mute'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleAudioCall}
                  className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] text-white hover:bg-rose-500"
                >
                  End
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {isLoading && (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Loading messages...
              </div>
            )}
            {!isLoading && messages.length === 0 && !error && (
              <p className="py-8 text-center text-xs text-slate-500">
                No messages yet. Start the conversation.
              </p>
            )}
            {messages.map((message) => {
              const isOwnMessage = message.senderEmail === currentUser.email;
              return (
                <div key={message.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                  <article
                    className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                      isOwnMessage
                        ? 'rounded-br-sm text-white'
                        : 'rounded-bl-sm border border-slate-700 bg-slate-800/80 text-slate-100'
                    }`}
                    style={isOwnMessage ? { backgroundColor: accentColor } : undefined}
                  >
                    <div className="mb-1 flex items-baseline gap-2">
                      <span className="text-[11px] font-semibold">
                        {isOwnMessage ? 'You' : message.senderName}
                      </span>
                      {!isOwnMessage && (
                        <span className="text-[9px] text-slate-400">{message.senderRole}</span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                    {message.audioUrl && (
                      <audio
                        controls
                        preload="metadata"
                        src={message.audioUrl}
                        className="mt-1.5 h-8 w-52 max-w-full"
                      />
                    )}
                    {message.callUrl && (
                      <a
                        href={message.callUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition"
                      >
                        <Video className="h-3.5 w-3.5" />
                        <span>Join Video Call</span>
                        <ExternalLink className="h-3 w-3 opacity-80" />
                      </a>
                    )}
                    <time className="mt-1 block text-right text-[9px] opacity-70">
                      {message.createdAt.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </time>
                  </article>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div role="alert" className="mx-3 mb-2 flex gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-[11px] text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {status && (
            <p role="status" className="mx-3 mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2 text-[11px] text-emerald-300">
              {status}
            </p>
          )}

          <form onSubmit={handleSend} className="flex items-end gap-2 border-t border-slate-800 p-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              rows={2}
              aria-label="Write a chat message"
              placeholder="Write a message..."
              className="max-h-28 min-h-10 flex-1 resize-y rounded-xl border border-slate-700 bg-[#080B12] px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isSending || isClearing}
              aria-label={isRecording ? 'Stop recording voice note' : 'Record voice note'}
              title={isRecording ? 'Stop & send voice note' : 'Record voice note'}
              className={`flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-500 animate-pulse'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span className="text-[11px] font-mono">{recordingSeconds}s</span>
                </>
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
            <button
              type="submit"
              disabled={!draft.trim() || isSending || isClearing || isRecording}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              style={{ backgroundColor: accentColor }}
            >
              {isSending
                ? <LoaderCircle className="h-4 w-4 animate-spin" />
                : <Send className="h-4 w-4" />}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close organization chat' : 'Open organization chat'}
        aria-expanded={isOpen}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 hover:opacity-95"
        style={{ backgroundColor: accentColor }}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}

