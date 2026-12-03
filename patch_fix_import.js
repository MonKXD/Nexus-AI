import fs from 'fs';
let code = fs.readFileSync('src/components/modules/AISecurity.tsx', 'utf8');

code = code.replace(
  "import {\n  Car, FaceAuthCapture } from '../FaceAuthCapture';",
  "import { FaceAuthCapture } from '../FaceAuthCapture';"
);

fs.writeFileSync('src/components/modules/AISecurity.tsx', code);
