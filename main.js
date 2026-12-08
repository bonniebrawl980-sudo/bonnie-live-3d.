import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x1b102b, 7, 17);
const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 100);
camera.position.set(0, 1.55, 7.4);

const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(mount.clientWidth, mount.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xded5ff, 0x382044, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 2.6);
key.position.set(3, 5, 5); key.castShadow = true; scene.add(key);
const rim = new THREE.PointLight(0xb65cff, 28, 10);
rim.position.set(-3, 2, -2); scene.add(rim);

const floor = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshBasicMaterial({color:0x6b3d83, transparent:true, opacity:.22}));
floor.rotation.x = -Math.PI/2; floor.position.y = -1.35; scene.add(floor);

const group = new THREE.Group(); scene.add(group);
const mat = (color, roughness=.72) => new THREE.MeshStandardMaterial({color, roughness});
const white = mat(0xf4f0f5), pink = mat(0xf04b9b), hair = mat(0xf28ab8), blue = mat(0x4e9ce8), dark = mat(0x29243a), skin = mat(0xffc5b1);
function ball(name, color, pos, scale, parent=group) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), color);
  m.name=name; m.position.set(...pos); m.scale.set(...scale); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function capsule(name, color, pos, radius, length, parent=group) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,12), color);
  m.name=name; m.position.set(...pos); m.castShadow=true; parent.add(m); return m;
}

// Demonstration mannequin: replace with the proper Bonnie GLB model when available.
const torso = capsule('torso', white, [0,-.35,0], .38,.58);
ball('pink chest detail', pink, [0,-.18,.34], [.17,.21,.055]);
const head = ball('head', skin, [0,.65,0], [.48,.55,.42]);
ball('hair cap', hair, [0,1.02,-.04], [.52,.30,.45]);
ball('left hair lock', hair, [-.39,.63,.02], [.18,.42,.2]);
ball('right hair lock', hair, [.39,.63,.02], [.18,.42,.2]);
// Helmet-like pink/blue accents, deliberately simple placeholders.
ball('helmet pink', pink, [-.28,1.13,.03], [.22,.13,.28]);
ball('helmet blue', blue, [.28,1.13,.03], [.22,.13,.28]);
const eyeL=ball('eye left', dark, [-.17,.73,.385], [.055,.075,.035]);
const eyeR=ball('eye right', dark, [.17,.73,.385], [.055,.075,.035]);
const mouth=ball('mouth', dark, [0,.48,.405], [.09,.025,.025]);
const armL=capsule('arm left', white, [-.52,-.27,0], .13,.43); armL.rotation.z=-.55;
const armR=capsule('arm right', white, [.52,-.27,0], .13,.43); armR.rotation.z=.55;
ball('glove left', blue, [-.65,-.57,.02], [.16,.14,.16]);
ball('glove right', blue, [.65,-.57,.02], [.16,.14,.16]);
const legL=capsule('leg left', white, [-.2,-1.0,0], .16,.34);
const legR=capsule('leg right', white, [.2,-1.0,0], .16,.34);
ball('boot left', blue, [-.22,-1.27,.08], [.22,.13,.29]);
ball('boot right', blue, [.22,-1.27,.08], [.22,.13,.29]);

let realModelLoaded=false;
const loader=new GLTFLoader();
loader.load('./assets/bonnie.glb', gltf=>{
  group.clear();
  const model=gltf.scene;
  model.position.set(0,-1.35,0);
  model.scale.setScalar(1);
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  group.add(model); realModelLoaded=true;
  document.querySelector('#hint').textContent='Modelo 3D carregado';
}, undefined, ()=>{ /* Keep the demonstration model visible if no GLB is supplied. */ });

let mode='idle', talkingUntil=0, blink=0;
const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  group.position.y=Math.sin(t*2.1)*.045;
  group.rotation.y=Math.sin(t*.55)*.13;
  if(mode==='gift'){group.rotation.z=Math.sin(t*8)*.10; group.scale.setScalar(1+Math.sin(t*8)*.025);}
  else {group.rotation.z=0; group.scale.setScalar(1);}
  if(!realModelLoaded){
    mouth.scale.y=(mode==='talk' || performance.now()<talkingUntil)? .11 + Math.abs(Math.sin(t*15))*.10 : .025;
    const blinkNow=(t%4.2);
    const eyeScale=blinkNow>3.95 ? .012 : .075;
    eyeL.scale.y=eyeScale; eyeR.scale.y=eyeScale;
    armL.rotation.z=-.55+(mode==='gift'?Math.sin(t*9)*.45:0);
    armR.rotation.z=.55+(mode==='gift'?Math.sin(t*9+1)*.45:0);
  }
  renderer.render(scene,camera);
}
animate();

function setMode(next){
  mode=next;
  document.querySelectorAll('.buttons button').forEach(b=>b.classList.remove('selected'));
  document.querySelector(`#${next}Btn`)?.classList.add('selected');
  document.querySelector('#message').textContent = next==='gift' ? 'Animação de agradecimento demonstrativa.' : next==='talk' ? 'Modo de fala demonstrativo.' : 'Bonnie está aguardando a live.';
}
document.querySelector('#idleBtn').addEventListener('click',()=>setMode('idle'));
document.querySelector('#talkBtn').addEventListener('click',()=>setMode('talk'));
document.querySelector('#giftBtn').addEventListener('click',()=>setMode('gift'));
document.querySelector('#speakBtn').addEventListener('click',()=>{
  const text=document.querySelector('#phrase').value.trim();
  if(!text) return;
  if(!('speechSynthesis' in window)){document.querySelector('#message').textContent='Este navegador não disponibilizou voz. Tente no Chrome atualizado.';return;}
  speechSynthesis.cancel();
  setMode('talk');
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='pt-BR'; utterance.rate=1.02; utterance.pitch=1.18;
  utterance.onend=()=>setMode('idle');
  utterance.onerror=()=>setMode('idle');
  speechSynthesis.speak(utterance);
});
window.addEventListener('resize',()=>{
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
});
