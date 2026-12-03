import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceCommandProps {
  onCommand: (command: string) => void;
}

export const VoiceCommand: React.FC<VoiceCommandProps> = ({ onCommand }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const triggerVoiceCommand = () => {
    setIsListening(true);
    setTranscript('Listening for command...');

    const simulatedCommands = [
      'open main gate',
      'view digital twin',
      'view analytics',
      'iot management',
      'solar dashboard',
      'security cameras'
    ];

    setTimeout(() => {
      const cmd = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)];
      setTranscript(cmd);
      setIsListening(false);
      setTimeout(() => {
        onCommand(cmd);
        setTimeout(() => setTranscript(''), 2500);
      }, 700);
    }, 1200);
  };

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      setTranscript('');
    } else {
      triggerVoiceCommand();
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        id="btn-voice-command-trigger"
        onClick={toggleListening}
        title="Voice Command Assistant"
        className={`p-1.5 rounded-lg border transition flex items-center justify-center ${
          isListening
            ? 'bg-red-950/40 border-red-800 text-red-400 animate-pulse'
            : 'bg-slate-900 border-slate-800 text-cyan-400 hover:bg-slate-800'
        }`}
      >
        {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>
      {transcript && (
        <span className={`text-[10px] font-mono truncate max-w-[140px] ${transcript.includes('Listening') ? 'text-cyan-400 animate-pulse' : 'text-emerald-300'}`}>
          "{transcript}"
        </span>
      )}
    </div>
  );
};

