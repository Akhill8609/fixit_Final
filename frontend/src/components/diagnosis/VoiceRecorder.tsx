import React, { useState, useEffect, useRef } from 'react'
import { Mic, Square, Sparkles } from 'lucide-react'

interface VoiceRecorderProps {
  onTranscript: (text: string) => void
}

export default function VoiceRecorder({ onTranscript }: Readonly<VoiceRecorderProps>) {
  const [isRecording, setIsRecording] = useState(false)
  const [waveHeights, setWaveHeights] = useState<number[]>([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4])
  const animationRef = useRef<number | null>(null)

  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }
        if (finalTranscript) {
          onTranscript(finalTranscript)
        }
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error)
        setIsRecording(false)
      }

      recognitionRef.current.onend = () => {
        setIsRecording(false)
      }
    }
  }, [onTranscript])

  const toggleRecording = () => {
    if (isRecording) {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      } else {
        setIsRecording(false)
      }
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    } else {
      // Start recording
      if (recognitionRef.current) {
        recognitionRef.current.start()
        setIsRecording(true)
      } else {
        alert("Speech recognition is not supported in this browser.")
      }
    }
  }

  // Animate mock waveform
  useEffect(() => {
    if (!isRecording) return

    const updateWaves = () => {
      setWaveHeights(Array.from({ length: 15 }, () => Math.floor(Math.random() * 24) + 4))
      animationRef.current = requestAnimationFrame(updateWaves)
    }

    animationRef.current = requestAnimationFrame(updateWaves)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isRecording])

  return (
    <div className="flex flex-col gap-3 p-4 bg-muted/30 border border-border rounded-2xl">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Voice Description</span>
        {isRecording && (
          <span className="text-[10px] bg-red-500/10 text-red-500 border border-red-500/20 px-2 py-0.5 rounded-full font-bold animate-pulse">
            Listening
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Waveform indicator */}
        <div className="flex-1 h-8 bg-background border border-border rounded-xl flex items-center justify-center gap-1 px-4 overflow-hidden">
          {isRecording ? (
            waveHeights.map((h, i) => (
              <div 
                key={i} 
                className="w-1 bg-primary rounded-full transition-all duration-75"
                style={{ height: `${h}px` }}
              />
            ))
          ) : (
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Click mic to record sound description
            </span>
          )}
        </div>

        {/* Record Button */}
        <button
          type="button"
          onClick={toggleRecording}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition shrink-0 shadow-sm ${
            isRecording 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-primary hover:bg-primary/95 text-primary-foreground'
          }`}
          title={isRecording ? "Stop recording" : "Record voice"}
        >
          {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      </div>
    </div>
  )
}
