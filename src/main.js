import './style.css'

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

let time = 0;

function draw() {
  // Clear with semi-transparent dark background for trailing effect
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  time += 0.02;

  // Draw some eldritch stars/spores
  for(let i = 0; i < 50; i++) {
    const x = canvas.width / 2 + Math.cos(time + i) * (100 + i * 5);
    const y = canvas.height / 2 + Math.sin(time * 0.8 + i) * (100 + i * 5);
    
    ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#8b5cf6';
    ctx.globalAlpha = Math.random() * 0.8;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Simple loop
function gameLoop() {
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
