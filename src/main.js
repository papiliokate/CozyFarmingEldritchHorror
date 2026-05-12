import './style.css';
import * as THREE from 'three';

// Basic setup
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const skyColor = new THREE.Color('#020617');
scene.background = skyColor;
scene.fog = new THREE.Fog(skyColor, 20, 80);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Input handling
const keys = { w: false, a: false, s: false, d: false };
window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = true;
});
window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = false;
});

// Environment setup
// Ground Plane
const groundGeo = new THREE.PlaneGeometry(500, 500);
const groundMat = new THREE.MeshStandardMaterial({ color: '#185137' });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(0xe2e8f0, 0.8);
moonLight.position.set(10, 20, 5);
scene.add(moonLight);

// Build Primitive Witch
const witchGroup = new THREE.Group();

// Body (Purple Sphere)
const bodyGeo = new THREE.SphereGeometry(1, 16, 16);
const bodyMat = new THREE.MeshStandardMaterial({ color: '#8b5cf6' });
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.position.y = 1.5;
witchGroup.add(body);

// Hat (Dark Cone)
const hatGeo = new THREE.ConeGeometry(1.2, 2, 16);
const hatMat = new THREE.MeshStandardMaterial({ color: '#111827' });
const hat = new THREE.Mesh(hatGeo, hatMat);
hat.position.y = 3;
witchGroup.add(hat);

// BroomHandle (Brown Cylinder)
const broomGeo = new THREE.CylinderGeometry(0.1, 0.1, 4, 8);
const broomMat = new THREE.MeshStandardMaterial({ color: '#5C4033' });
const broom = new THREE.Mesh(broomGeo, broomMat);
broom.rotation.x = Math.PI / 2; // Lie flat across Z axis
broom.position.y = 1;
// Offset the broom slightly to stick out predominantly behind and in front
witchGroup.add(broom);

scene.add(witchGroup);

// Game variables
let hasMoved = false;
const uiLayer = document.getElementById('ui-layer');

const speed = 15;
let lastTime = performance.now();
let currentAngle = 0;

// Game loop
function animate() {
    requestAnimationFrame(animate);
    const now = performance.now();
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    let dx = 0;
    let dz = 0;

    if (keys.w) dz -= 1;
    if (keys.s) dz += 1;
    if (keys.a) dx -= 1;
    if (keys.d) dx += 1;

    // Normalize diagonal movement
    if (dx !== 0 && dz !== 0) {
        const length = Math.sqrt(dx * dx + dz * dz);
        dx /= length;
        dz /= length;
    }

    witchGroup.position.x += dx * speed * dt;
    witchGroup.position.z += dz * speed * dt;

    if ((dx !== 0 || dz !== 0) && !hasMoved) {
        hasMoved = true;
        if (uiLayer) {
            uiLayer.classList.add('fade-out');
            setTimeout(() => uiLayer.remove(), 1000); // Remove from DOM after transition
        }
    }

    // Handle rotation if moving
    if (dx !== 0 || dz !== 0) {
        // Calculate tangent angle for rotation
        const targetAngle = Math.atan2(dx, dz);
        
        // Simple linear interpolation to smooth the rotation
        // Wrapping angle difference to solve the 360-degree snap
        let diff = targetAngle - currentAngle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        
        currentAngle += diff * dt * 8; // Turn speed factor
        witchGroup.rotation.y = currentAngle;
    }

    // Gentle hover animation
    witchGroup.position.y = Math.sin((now / 1000) * 2) * 0.2;

    // Camera follow (locked orientation tracking)
    camera.position.x = witchGroup.position.x;
    camera.position.z = witchGroup.position.z + 12; // Backwards on Z
    camera.position.y = 8; // Above
    camera.lookAt(witchGroup.position);

    renderer.render(scene, camera);
}

animate();
