const rpmModal = document.getElementById('rpmModal');
const rpmFrame = document.getElementById('rpmFrame');
const btnCreate = document.getElementById('btnCreate');

btnCreate.addEventListener('click', () => rpmModal.classList.add('open'));

window.addEventListener('message', (event) => {
  if (event.data?.source !== 'readyplayerme') return;
  if (event.data.eventName === 'v1.frame.ready') {
    rpmFrame.contentWindow.postMessage({ target:'readyplayerme', type:'subscribe', eventName:'v1.avatar.exported' }, '*');
  }
  if (event.data.eventName === 'v1.avatar.exported') {
    const url = event.data.data.url;
    if (url) {
      loadAvatar(url);
      rpmModal.classList.remove('open');
    }
  }
});

let scene, camera, renderer, controls, mixer;
const canvas = document.getElementById('avatarCanvas');
scene = new THREE.Scene();
camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.1, 100);
camera.position.set(0,1.5,2.8);
renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0,1.5,0);
controls.enableDamping = true;

scene.add(new THREE.HemisphereLight(0xffffff,0x444444,0.8));
const dir = new THREE.DirectionalLight(0xffffff,1);
dir.position.set(2,4,3);
scene.add(dir);

const loader = new THREE.GLTFLoader();
let currentModel;

function loadAvatar(url) {
  if (currentModel) scene.remove(currentModel);
  loader.load(url, (gltf) => {
    currentModel = gltf.scene;
    scene.add(currentModel);
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(currentModel);
      mixer.clipAction(gltf.animations[0]).play();
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  if (mixer) mixer.update(1/60);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});