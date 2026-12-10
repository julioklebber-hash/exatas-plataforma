// Gera src/vendor_three.js: Three.js (MIT) com só o que os Labs usam, num IIFE global EXATAS_THREE.
// Uso: node design/labs3d/gerar_vendor_three.mjs   (precisa de three e esbuild do package.json em node_modules)
import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
const CORE = `ACESFilmicToneMapping AdditiveBlending AmbientLight ArrowHelper AxesHelper BackSide BoxGeometry BufferAttribute
BufferGeometry CanvasTexture CapsuleGeometry CatmullRomCurve3 CircleGeometry Clock Color ConeGeometry CylinderGeometry
DirectionalLight DodecahedronGeometry DoubleSide EdgesGeometry Euler ExtrudeGeometry Float32BufferAttribute Fog FrontSide
GridHelper Group HemisphereLight IcosahedronGeometry InstancedMesh LatheGeometry Line LineBasicMaterial LineDashedMaterial
LineLoop LineSegments MathUtils Matrix4 Mesh MeshBasicMaterial MeshLambertMaterial MeshPhongMaterial MeshStandardMaterial
NormalBlending Object3D OctahedronGeometry OrthographicCamera PerspectiveCamera PlaneGeometry PointLight Points PointsMaterial
QuadraticBezierCurve3 Quaternion RingGeometry SRGBColorSpace Scene Shape ShapeGeometry SphereGeometry SpotLight Sprite
SpriteMaterial TetrahedronGeometry TorusGeometry TubeGeometry Vector2 Vector3 WebGLRenderer WireframeGeometry
MeshPhysicalMaterial PCFShadowMap VSMShadowMap AgXToneMapping NeutralToneMapping NoToneMapping PMREMGenerator`.split(/\s+/);
const versao = JSON.parse(readFileSync('node_modules/three/package.json', 'utf8')).version;
const entrada = `export {${CORE.join(', ')}} from 'three';\nexport {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';\n`;
const r = await build({stdin: {contents: entrada, resolveDir: process.cwd(), loader: 'js'}, bundle: true, minify: true,
  format: 'iife', globalName: 'EXATAS_THREE', target: 'es2020', write: false, legalComments: 'none', treeShaking: true});
const rev = versao.split('.')[1];
const cab = `/* three.js r${rev} (https://threejs.org) — MIT License, Copyright © 2010-2025 three.js authors. Tree-shaken offline bundle for the Lab scenes. Gerado por design/labs3d/gerar_vendor_three.mjs. */\n`;
writeFileSync('src/vendor_three.js', cab + r.outputFiles[0].text);
console.log(`src/vendor_three.js: r${rev}, ${CORE.length + 1} exportações, ${(r.outputFiles[0].text.length / 1024).toFixed(0)} KB`);
