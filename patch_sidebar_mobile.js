import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

code = code.replace(
  "  ChevronDown\n} from 'lucide-react';",
  "  ChevronDown,\n  X\n} from 'lucide-react';"
);

code = code.replace(
  "  onRoleChange: (role: UserRole) => void;\n}",
  "  onRoleChange: (role: UserRole) => void;\n  isMobileMenuOpen?: boolean;\n  onCloseMobileMenu?: () => void;\n}"
);

code = code.replace(
  "  onRoleChange,\n}) => {",
  "  onRoleChange,\n  isMobileMenuOpen,\n  onCloseMobileMenu,\n}) => {"
);

// update aside classes
const asideMatch = `<aside id="sidebar-nav" className={\`\${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 bg-[#0a0f1a] border-r border-slate-800/80 flex flex-col justify-between select-none shrink-0 text-slate-300\`}>`;

const asideNew = `
    <>
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={onCloseMobileMenu}
        />
      )}
      <aside 
        id="sidebar-nav" 
        className={\`
          fixed md:relative z-50 h-[calc(100vh-4rem)] md:h-auto
          \${isCollapsed ? 'md:w-20' : 'md:w-64'} w-72
          \${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          transition-all duration-300 bg-[#0a0f1a] border-r border-slate-800/80 flex flex-col justify-between select-none shrink-0 text-slate-300
        \`}
      >
        {isMobileMenuOpen && (
          <button 
            className="absolute top-2 right-2 md:hidden p-2 text-slate-400 hover:text-white"
            onClick={onCloseMobileMenu}
          >
            <X className="w-5 h-5" />
          </button>
        )}
`;

code = code.replace(asideMatch, asideNew);

// update aside closing tag to close the fragment
code = code.replace(
  "    </aside>\n  );\n};",
  "    </aside>\n    </>\n  );\n};"
);

// also hide collapse toggle on mobile
const collapseMatch = `{/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-6 bg-slate-800 border border-slate-700 text-slate-300 p-1 rounded-full hover:bg-slate-700 hover:text-white transition shadow-md z-10"
        >`;
const collapseNew = `{/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:block absolute -right-3 top-6 bg-slate-800 border border-slate-700 text-slate-300 p-1 rounded-full hover:bg-slate-700 hover:text-white transition shadow-md z-10"
        >`;
        
code = code.replace(collapseMatch, collapseNew);

fs.writeFileSync('src/components/Sidebar.tsx', code);
