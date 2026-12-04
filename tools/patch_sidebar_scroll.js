import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

const scrollMatch = `<div className="space-y-1">
          <div className={\`px-2 pb-2 flex \${isCollapsed ? 'justify-center' : 'justify-between'} items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold\`}>`;
const scrollNew = `<div className="space-y-1 flex-1 overflow-y-auto overflow-x-hidden pt-1">
          <div className={\`px-2 pb-2 flex \${isCollapsed ? 'justify-center' : 'justify-between'} items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold\`}>`;
code = code.replace(scrollMatch, scrollNew);

// Make the outer wrapper flex-1 as well
const outerMatch = `<div className="py-4 space-y-4 px-3 relative">`;
const outerNew = `<div className="py-4 space-y-4 px-3 relative flex-1 flex flex-col min-h-0">`;
code = code.replace(outerMatch, outerNew);

fs.writeFileSync('src/components/Sidebar.tsx', code);
