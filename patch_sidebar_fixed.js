import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

const classMatch = "fixed md:relative z-50 h-[calc(100vh-4rem)] md:h-auto";
const classNew = "fixed inset-y-0 left-0 md:relative z-50 h-full";
code = code.replace(classMatch, classNew);

fs.writeFileSync('src/components/Sidebar.tsx', code);
