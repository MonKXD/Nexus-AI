import fs from 'fs';
let code = fs.readFileSync('src/components/Header.tsx', 'utf8');

const copilotMatch = `<button
          id="btn-toggle-ai-copilot"
          onClick={onToggleAICopilot}
          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-medium flex items-center space-x-1.5 shadow-md shadow-cyan-900/20 transition"
        >
          <Bot className="w-4 h-4 text-cyan-200" />
          <span className="font-semibold">AI Copilot</span>
          <Sparkles className="w-3 h-3 text-cyan-200" />
        </button>`;

const copilotNew = `<button
          id="btn-toggle-ai-copilot"
          onClick={onToggleAICopilot}
          className="px-2 md:px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-medium flex items-center space-x-1.5 shadow-md shadow-cyan-900/20 transition"
        >
          <Bot className="w-4 h-4 text-cyan-200" />
          <span className="hidden md:inline font-semibold">AI Copilot</span>
          <Sparkles className="hidden md:inline w-3 h-3 text-cyan-200" />
        </button>`;

code = code.replace(copilotMatch, copilotNew);

fs.writeFileSync('src/components/Header.tsx', code);
