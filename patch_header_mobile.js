import fs from 'fs';
let code = fs.readFileSync('src/components/Header.tsx', 'utf8');

// add Menu icon
code = code.replace(
  "  Building2\n} from 'lucide-react';",
  "  Building2,\n  Menu\n} from 'lucide-react';"
);

// add onToggleMobileMenu to HeaderProps
code = code.replace(
  "  onVoiceCommand: (cmd: string) => void;\n}",
  "  onVoiceCommand: (cmd: string) => void;\n  onToggleMobileMenu?: () => void;\n}"
);

code = code.replace(
  "  onVoiceCommand,\n}) => {",
  "  onVoiceCommand,\n  onToggleMobileMenu,\n}) => {"
);

const oldBrandMatch = `<div className="flex items-center space-x-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/10">`;
const newBrandMatch = `<div className="flex items-center space-x-2.5">
          {/* Hamburger Menu for Mobile */}
          <button className="md:hidden p-1.5 -ml-2 mr-1 text-slate-400 hover:text-white" onClick={onToggleMobileMenu}>
             <Menu className="w-5 h-5" />
          </button>
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/10">`;

code = code.replace(oldBrandMatch, newBrandMatch);

fs.writeFileSync('src/components/Header.tsx', code);
