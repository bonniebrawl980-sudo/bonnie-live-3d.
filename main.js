
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const mount = document.querySelector('#scene');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bcbf2);
scene.fog = new THREE.Fog(0x9bcbf2, 18, 45);

const camera = new THREE.PerspectiveCamera(
  45,
  mount.clientWidth / mount.clientHeight,
  0.1,
  100
);
camera.position.set(0, 3.2, 9);
camera.lookAt(0, -0.2, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(mount.clientWidth, mount.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

// ILUMINAÇÃO
scene.add(new THREE.HemisphereLight(0xffffff, 0x64708c, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(5, 10, 6);
sun.castShadow = true;
scene.add(sun);

// MATERIAIS
const material = (color, roughness = 0.8) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const groundY = -1.36;

// CHÃO
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  material(0x62ad65)
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = groundY;
ground.receiveShadow = true;
scene.add(ground);

// PRAÇA
const plaza = new THREE.Mesh(
  new THREE.CircleGeometry(2.15, 64),
  material(0xe6c5ed)
);
plaza.rotation.x = -Math.PI / 2;
plaza.position.y = groundY + 0.015;
scene.add(plaza);

// ESTRADA
const road = new THREE.Mesh(
  new THREE.TorusGeometry(2.75, 0.42, 12, 100),
  material(0x56546b)
);
road.rotation.x = Math.PI / 2;
road.position.y = groundY + 0.04;
scene.add(road);

const roadLine = new THREE.Mesh(
  new THREE.TorusGeometry(2.75, 0.025, 8, 100),
  material(0xffdf72)
);
roadLine.rotation.x = Math.PI / 2;
roadLine.position.y = groundY + 0.08;
scene.add(roadLine);

// PRÉDIOS
function building(x, z, w, h, d, color) {
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material(color)
  );
  body.position.set(x, groundY + h / 2, z);
  body.castShadow = true;
  body.receiveShadow = true;
  scene.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.18, 0.18, d + 0.18),
    material(0xf3c5e0)
  );
  roof.position.set(x, groundY + h + 0.08, z);
  scene.add(roof);

  for (let i = -1; i <= 1; i++) {
    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.19, h * 0.18, 0.06),
      material(0x9ee5ff)
    );
    windowMesh.position.set(
      x + i * w * 0.29,
      groundY + h * 0.62,
      z + d / 2 + 0.035
    );
    scene.add(windowMesh);
  }
}

building(-5, -4, 2.1, 3.5, 2, 0xf28bbd);
building(0, -6, 2.6, 4.2, 2, 0x75b8ed);
building(5, -4, 2.2, 3.3, 2, 0xf5c56d);
building(-5, 3, 2.1, 3.1, 2, 0x9b83df);
building(5, 3, 2.2, 3.7, 2, 0x72cbb0);

// ÁRVORES
function tree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.17, 0.8, 8),
    material(0x80502d)
  );
  trunk.position.set(x, groundY + 0.4, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 12, 10),
    material(0x278c55)
  );
  leaves.position.set(x, groundY + 1.15, z);
  leaves.castShadow = true;
  scene.add(leaves);
}

tree(-4, -1);
tree(4, -1);
tree(-4, 5);
tree(4, 5);
tree(0, -8);

// PLACAS
function sign(x, z, color) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 1.4, 8),
    material(0x55516b)
  );
  pole.position.set(x, groundY + 0.7, z);
  scene.add(pole);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.4, 0.12),
    material(color)
  );
  board.position.set(x, groundY + 1.35, z);
  scene.add(board);
}

sign(-3.5, 1.5, 0xff70b9);
sign(3.5, 1.5, 0x65baff);

// CARREGAR A RUA 3D
const loader = new GLTFLoader();

loader.load('./street.glb', gltf => {
  const street = gltf.scene;

  street.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(street);
  const center = new THREE.Vector3();
  box.getCenter(center);

  street.position.x -= center.x;
  street.position.z -= center.z;
  street.position.y += groundY + 0.04 - box.min.y;

  scene.add(street);
}, undefined, error => {
  console.error('Não foi possível carregar street.glb:', error);
});

// PERSONAGEM
const group = new THREE.Group();
scene.add(group);

// MODELO PROVISÓRIO
const white = material(0xf4f0f5);
const pink = material(0xf04b9b);
const hair = material(0xf28ab8);
const blue = material(0x4e9ce8);
const dark = material(0x29243a);
const skin = material(0xffc5b1);

function ball(name, color, pos, scale) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18),
    color
  );
  mesh.name = name;
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  group.add(mesh);
  return mesh;
}

function capsule(name, color, pos, radius, length) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, length, 5, 12),
    color
  );
  mesh.name = name;
  mesh.position.set(...pos);
  mesh.castShadow = true;
  group.add(mesh);
  return mesh;
}

capsule('torso', white, [0, -0.35, 0], 0.38, 0.58);
ball('chest', pink, [0, -0.18, 0.34], [0.17, 0.21, 0.055]);
ball('head', skin, [0, 0.65, 0], [0.48, 0.55, 0.42]);
ball('hair', hair, [0, 1.02, -0.04], [0.52, 0.30, 0.45]);
ball('hair left', hair, [-0.39, 0.63, 0.02], [0.18, 0.42, 0.2]);
ball('hair right', hair, [0.39, 0.63, 0.02], [0.18, 0.42, 0.2]);
ball('helmet pink', pink, [-0.28, 1.13, 0.03], [0.22, 0.13, 0.28]);
ball('helmet blue', blue, [0.28, 1.13, 0.03], [0.22, 0.13, 0.28]);
ball('eye left', dark, [-0.17, 0.73, 0.385], [0.055, 0.075, 0.035]);
ball('eye right', dark, [0.17, 0.73, 0.385], [0.055, 0.075, 0.035]);
capsule('arm left', white, [-0.52, -0.27, 0], 0.13, 0.43);
capsule('arm right', white, [0.52, -0.27, 0], 0.13, 0.43);
capsule('leg left', white, [-0.2, -1, 0], 0.16, 0.34);
capsule('leg right', white, [0.2, -1, 0], 0.16, 0.34);
ball('boot left', blue, [-0.22, -1.27, 0.08], [0.22, 0.13, 0.29]);
ball('boot right', blue, [0.22, -1.27, 0.08], [0.22, 0.13, 0.29]);

// ANIMAÇÃO FACIAL COMPATÍVEL, SE EXISTIR
let mouthTargets = [];
let isSpeaking = false;

loader.load('./bonnie_geo.glb', gltf => {
  group.clear();

  const model = gltf.scene;
  model.position.set(0, -1.35, 0);
  model.scale.setScalar(1);

  mouthTargets = [];

  model.traverse(obj => {
    if (!obj.isMesh) return;

    obj.castShadow = true;
    obj.receiveShadow = true;

    if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
      for (const [name, index] of Object.entries(obj.morphTargetDictionary)) {
        if (/mouth.?open|jaw.?open|viseme.?aa|viseme.?oh/i.test(name)) {
          mouthTargets.push({
            mesh: obj,
            index
          });
        }
      }
    }
  });

  group.add(model);

  document.querySelector('#hint').textContent =
    'Bonnie chegou ao Starr Park!';
}, undefined, error => {
  console.error('Erro ao carregar Bonnie:', error);
  document.querySelector('#hint').textContent =
    'Modelo demonstrativo carregado';
});

// PASSEIO
let mode = 'idle';
let walkAngle = 0;

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  const walking = mode === 'idle';

  if (walking) {
    // Caminhada contínua pela estrada circular
    walkAngle += delta * 0.12;

    group.position.x = Math.cos(walkAngle) * 2.75;
    group.position.z = Math.sin(walkAngle) * 2.75;

    // A personagem acompanha a direção do caminho
    group.rotation.y = -walkAngle;

    // Movimento vertical muito discreto
    group.position.y = Math.abs(Math.sin(t * 6)) * 0.018;
  } else {
    // Parada tranquila ao conversar ou agradecer
    group.position.y = 0;
  }

  // Boca: só funciona se o modelo tiver morph targets faciais
  for (const target of mouthTargets) {
    target.mesh.morphTargetInfluences[target.index] =
      isSpeaking ? Math.max(0, Math.sin(t * 13)) * 0.75 : 0;
  }

  renderer.render(scene, camera);
}

animate();

// CONTROLES
function setMode(next) {
  mode = next;

  document.querySelectorAll('.buttons button')
    .forEach(button => button.classList.remove('selected'));

  document.querySelector(`#${next}Btn`)?.classList.add('selected');

  const messages = {
    idle: 'Bonnie está passeando pelo Starr Park!',
    talk: 'Bonnie parou para conversar!',
    gift: 'Bonnie está agradecendo pelo presente!'
  };

  document.querySelector('#message').textContent = messages[next];
}

document.querySelector('#idleBtn').addEventListener('click', () => setMode('idle'));

document.querySelector('#talkBtn').addEventListener('click', () => {
  speechSynthesis.cancel();
  isSpeaking = false;
  setMode('talk');
});

document.querySelector('#giftBtn').addEventListener('click', () => {
  speechSynthesis.cancel();
  isSpeaking = false;
  setMode('gift');
});

// FALA
document.querySelector('#speakBtn').addEventListener('click', () => {
  const text = document.querySelector('#phrase').value.trim();
  if (!text) return;

  if (!('speechSynthesis' in window)) {
    document.querySelector('#message').textContent =
      'Este navegador não disponibilizou voz.';
    return;
  }

  speechSynthesis.cancel();
  setMode('talk');

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = 1.02;
  utterance.pitch = 1.18;

  utterance.onstart = () => {
    isSpeaking = true;
  };

  utterance.onend = () => {
    isSpeaking = false;
    setMode('idle');
  };

  utterance.onerror = () => {
    isSpeaking = false;
    setMode('idle');
  };

  speechSynthesis.speak(utterance);
});

// REDIMENSIONAR
window.addEventListener('resize', () => {
  const w = mount.clientWidth;
  const h = mount.clientHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});
