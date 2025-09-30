import * as THREE from "three";
import { Reflector } from "three/examples/jsm/Addons.js";
import { Tween, Easing, update } from "tween";

const images = [
  "socrates.jpg",
  "stars.jpg",
  "wave.jpg",
  "spring.jpg",
  "mountain.jpg",
  "sunday.jpg",
];

const titles = [
  "The Death of Socrates",
  "Starry Night",
  "The Great Wave off Kanagawa",
  "Effect of Spring, Giverny",
  "Mount Corcoran",
  "A Sunday on La Grande Jatte",
];

const artists = [
  "Jacques-Louis David",
  "Vincent Van Gogh",
  "Katsushika Hokusai",
  "Claude Monet",
  "Albert Bierstadt",
  "George Seurat",
];

const scene = new THREE.Scene();
const textureLoader = new THREE.TextureLoader();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const leftArrowImage = textureLoader.load(`left.png`);
const rightArrowImage = textureLoader.load(`right.png`);

const rootNode = new THREE.Object3D();
scene.add(rootNode);

let count = 6;
for (let i = 0; i < count; i++) {
  const texture = textureLoader.load(images[i]);
  texture.colorSpace = THREE.SRGBColorSpace;

  const baseNode = new THREE.Object3D();
  baseNode.rotation.y = i * ((2 * Math.PI) / count);

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.2, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x202020 })
  );

  border.position.z = -4;
  baseNode.add(border);

  const artwork = new THREE.Mesh(
    new THREE.BoxGeometry(3, 2, 0.1),
    new THREE.MeshStandardMaterial({ map: texture })
  );
  artwork.name = `Artwork_${i}`;
  artwork.position.z = -4;
  baseNode.add(artwork);

  const leftArrow = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.01),
    new THREE.MeshStandardMaterial({ map: leftArrowImage, transparent: true })
  );
  leftArrow.name = "LeftArrow";
  leftArrow.userData = i === count - 1 ? 0 : i + 1;
  leftArrow.position.set(-1.8, 0, -4);
  baseNode.add(leftArrow);

  const rightArrow = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.01),
    new THREE.MeshStandardMaterial({ map: rightArrowImage, transparent: true })
  );
  rightArrow.name = "RightArrow";
  rightArrow.userData = i === 0 ? count - 1 : i - 1;
  rightArrow.position.set(1.8, 0, -4);
  baseNode.add(rightArrow);

  rootNode.add(baseNode);
}

const mirror = new Reflector(new THREE.CircleGeometry(10), {
  color: 0x383736,
  textureHeight: window.innerHeight,
  textureWidth: window.innerWidth,
});
mirror.position.y = -1.1;
mirror.rotateX(-Math.PI / 2);
scene.add(mirror);

const spotlight = new THREE.SpotLight(0xffffff, 100.0, 10.0, 0.65, 0.5);
spotlight.position.set(0, 5, 0);
spotlight.target.position.set(0, 1, -5);
scene.add(spotlight.target);
scene.add(spotlight);

function animate() {
  //rootNode.rotation.y += 0.002;
  update();
  renderer.render(scene, camera);
}

window.addEventListener("resize", function (e) {
  camera.aspect = this.window.innerWidth / this.window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(this.window.innerWidth, this.window.innerHeight);
  mirror
    .getRenderTarget()
    .setSize(this.window.innerWidth, this.window.innerHeight);
});

const titleElement = document.getElementById("title");
const artistElement = document.getElementById("artist");

const rotateGallery = function (direction, index) {
  let deltaY = direction * ((2 * Math.PI) / count);

  new Tween(rootNode.rotation)
    .to({
      y: rootNode.rotation.y + deltaY,
    })
    .easing(Easing.Quadratic.InOut)
    .start()
    .onStart(() => {
      titleElement.style.opacity = 0;
      artistElement.style.opacity = 0;
    })
    .onComplete(() => {
      titleElement.innerText = titles[index];
      artistElement.innerText = artists[index];
      titleElement.style.opacity = 1;
      artistElement.style.opacity = 1;
    });
};

window.addEventListener("click", function (e) {
  const raycaster = new THREE.Raycaster();

  const mouseNDC = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );

  raycaster.setFromCamera(mouseNDC, camera);

  const intersections = raycaster.intersectObject(rootNode, true);
  if (intersections.length > 0) {
    let newIndex = intersections[0].object.userData;
    if (intersections[0].object.name === "LeftArrow") {
      rotateGallery(-1, newIndex);
    }

    if (intersections[0].object.name === "RightArrow") {
      rotateGallery(1, newIndex);
    }
  }
});

document.querySelector("#title").textContent = titles[0];
document.querySelector("#artist").textContent = titles[1];
