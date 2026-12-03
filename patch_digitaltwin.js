import fs from 'fs';
let code = fs.readFileSync('src/components/DigitalTwin.tsx', 'utf8');

code = code.replace(
  "import { DigitalTwinObject } from '../types';",
  "import { DigitalTwinObject } from '../types';\nimport { OrbitControls } from 'three/addons/controls/OrbitControls.js';"
);

// We need to inject controls into useEffect
let useEffectContent = code.match(/useEffect\(\(\) => \{\n\s+if \(\!mountRef\.current\) return;([\s\S]+?)return \(\) =>/)[1];

let newUseEffectContent = useEffectContent.replace(
  /\/\/ 16\. MANUAL ROTATION[\s\S]+?(?=\/\/ 17\. ANIMATION LOOP)/,
  `// 16. ORBIT CONTROLS & CLICK RAYCASTING
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const domElem = renderer.domElement;
    
    const controls = new OrbitControls(camera, domElem);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below ground
    controls.minDistance = 15;
    controls.maxDistance = 130;
    
    // Auto-rotate if requested
    controls.autoRotate = isRotating;
    controls.autoRotateSpeed = orbitSpeed * 100;

    let clickStart = { x: 0, y: 0 };
    const onPointerDown = (e) => { clickStart = { x: e.clientX, y: e.clientY }; };
    const onPointerUp = (e) => {
      const dx = e.clientX - clickStart.x;
      const dy = e.clientY - clickStart.y;
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) {
        const rect = domElem.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 - 1;
        // Wait, y should be + 1. Let's fix that below
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(scene.children, true);
        for (const hit of intersects) {
          if (hit.object.userData && hit.object.userData.id) {
            const match = objects.find((o) => o.id === hit.object.userData.id);
            if (match) {
              onSelectObject(match);
              break;
            }
          }
        }
      }
    };
    domElem.addEventListener('pointerdown', onPointerDown);
    domElem.addEventListener('pointerup', onPointerUp);
    
    // Attach controls to a ref so we can use it outside if needed
    if (!window.__dtControls) window.__dtControls = controls;
    `
);

// We need to update the ANIMATION LOOP to remove lerping and just update controls
let animateLoop = code.match(/const animate = \(\) => \{([\s\S]+?)renderer\.render\(scene, camera\);/)[1];
let newAnimateLoop = animateLoop
  .replace(/\/\/ Auto-orbit if manually enabled by user[\s\S]+?camera\.lookAt\(currentLookAt\.current\);/, 'controls.update();');

// We also need to update applyCameraPreset to immediately apply to controls instead of lerping
let applyPreset = code.match(/const applyCameraPreset = \(preset: typeof cameraPreset\) => \{([\s\S]+?)\};\n\n  return \(/)[1];
let newApplyPreset = applyPreset.replace(
  /\/\/ Force immediate position calculation[\s\S]+/,
  `if (window.__dtControls) {
      const controls = window.__dtControls;
      const r = sphericalRef.current.radius;
      const el = sphericalRef.current.elevation;
      const az = sphericalRef.current.azimuth;
      
      const cx = targetLookAt.current.x + r * Math.cos(el) * Math.sin(az);
      const cy = targetLookAt.current.y + r * Math.sin(el);
      const cz = targetLookAt.current.z + r * Math.cos(el) * Math.cos(az);
      
      cameraRef.current.position.set(cx, cy, cz);
      controls.target.copy(targetLookAt.current);
      controls.update();
    }`
);

// Replace everything in code
code = code.replace(useEffectContent, newUseEffectContent);
code = code.replace(animateLoop, newAnimateLoop);
code = code.replace(applyPreset, newApplyPreset);

// Also remove pointerdown/up/move/wheel from return () => {} cleanup
code = code.replace(
  /domElem\.removeEventListener\('pointerdown', handlePointerDown\);\s+window\.removeEventListener\('pointermove', handlePointerMove\);\s+window\.removeEventListener\('pointerup', handlePointerUp\);\s+domElem\.removeEventListener\('wheel', handleWheel\);/,
  `domElem.removeEventListener('pointerdown', onPointerDown);
      domElem.removeEventListener('pointerup', onPointerUp);
      controls.dispose();`
);

fs.writeFileSync('src/components/DigitalTwin.tsx', code);
