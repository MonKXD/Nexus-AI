import fs from 'fs';
let code = fs.readFileSync('src/components/VoiceCommand.tsx', 'utf8');

code = code.replace(
  `      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };`,
  `      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        let errorMessage = "Voice error";
        if (event.error === 'audio-capture') errorMessage = "Mic not found/denied";
        if (event.error === 'network') errorMessage = "Network error";
        if (event.error === 'not-allowed') errorMessage = "Mic access denied";
        setTranscript(errorMessage);
        setIsListening(false);
        setTimeout(() => setTranscript(''), 3000);
      };`
);

// We need to also modify the transcript rendering so it shows even if not listening temporarily, but it's okay to just show it when `transcript` has a value.
const renderMatch = `{isListening && transcript && (
        <span className="text-[10px] font-mono text-cyan-300 truncate max-w-[120px]">
          "{transcript}"
        </span>
      )}`;
const renderReplacement = `{transcript && (
        <span className={\`text-[10px] font-mono truncate max-w-[120px] \${!isListening && transcript.includes('error') || transcript.includes('denied') || transcript.includes('Mic') ? 'text-red-400' : 'text-cyan-300'}\`}>
          "{transcript}"
        </span>
      )}`;
      
code = code.replace(renderMatch, renderReplacement);

fs.writeFileSync('src/components/VoiceCommand.tsx', code);
