const canvas = document.getElementById('rhythmCanvas');
const ctx = canvas.getContext('2d');
let audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Responsive canvas setup
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Particle system for visual rhythm
const particles = [];
class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = Math.random() * 3 + 2;
        this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
        this.life = 1;
        this.alpha = 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 0.005;
        this.alpha = Math.min(this.life * 2, 1);
        this.radius *= 0.99;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        
        if (this.life <= 0) this.reset();
    }
}

// Audio rhythm generator
function createOscillator(freq) {
    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = freq;
    gainNode.gain.value = 0.1;
    
    osc.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    return { osc, gainNode };
}

// Interactive animation loop
function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add new particles on mouse move
    canvas.addEventListener('mousemove', (e) => {
        for (let i = 0; i < 3; i++) {
            const p = new Particle();
            p.x = e.clientX;
            p.y = e.clientY;
            particles.push(p);
        }
    });

    // Sound trigger on click
    canvas.addEventListener('click', () => {
        const baseFreq = [110, 220, 440, 880][Math.floor(Math.random() * 4)];
        const sequence = [0, 7, 12, 7].map(n => baseFreq * Math.pow(2, n/12));
        
        sequence.forEach((freq, i) => {
            const { osc, gainNode } = createOscillator(freq);
            osc.start(audioContext.currentTime + i * 0.2);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime + i * 0.2);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + i * 0.2 + 0.5);
            osc.stop(audioContext.currentTime + i * 0.2 + 0.5);
        });
    });

    // Update and draw particles
    particles.forEach((p, index) => {
        p.update();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.color.split('(')[1].split(')')[0]}, ${p.alpha})`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${p.color.split('(')[1].split(')')[0]}, ${p.alpha * 0.5})`;
        ctx.stroke();
        
        if (p.radius <= 0) particles.splice(index, 1);
    });

    requestAnimationFrame(animate);
}

// Historical timeline data
const pioneersTimeline = [
    { year: 1989, name: "Philip Emeagwali", contribution: "World's fastest computer computations" },
    { year: 2011, name: "Kimberly Bryant", contribution: "Founded Black Girls Code" },
    { year: 1980, name: "Mark Dean", contribution: "Co-invented IBM PC" }
];

// Start the experience
animate();
console.log("𓃰 Explore African tech history in console 𓃰");
pioneersTimeline.forEach(p => {
    console.log(`%c${p.year} - ${p.name}: ${p.contribution}`, 
        'color: #0ff; font-size: 14px;');
});