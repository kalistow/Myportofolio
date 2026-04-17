/**
 * Holographic Abstract Waves & Digital Nodes Animation
 * Creates a dynamic, interactive background with neon waves (Purple, Blue, Orange)
 * and tech-styled digital nodes connected by fine lines.
 */

document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;

    // Configuration for Holographic Waves (Purple, Blue, Orange)
    const waves = [
        { yOffset: 15, length: 0.005, amplitude: 70, speed: 0.015, color: 'rgba(138, 43, 226, 0.45)' },   // Purple 
        { yOffset: -15, length: 0.004, amplitude: 85, speed: 0.02, color: 'rgba(0, 85, 255, 0.4)' },      // Blue
        { yOffset: 35, length: 0.006, amplitude: 50, speed: 0.025, color: 'rgba(255, 120, 0, 0.4)' },     // Orange
        { yOffset: -5, length: 0.003, amplitude: 110, speed: 0.012, color: 'rgba(147, 112, 219, 0.3)' }   // Light Purple Blend
    ];

    let particles = [];
    // Calculate node amount based on screen size: clean and minimalist
    const particleCount = window.innerWidth < 768 ? 20 : 45; 
    const connectionDistance = 160;

    let time = 0;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    // Mouse & Scroll tracking
    const mouse = { x: width / 2, y: height / 2 };
    let scrollY = window.scrollY || 0;

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    });

    // Digital Icon Nodes class
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            // Slow, floating movement
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            // Very thin, small digital nodes
            this.size = Math.random() * 1.5 + 0.8; 
            // Randomly pick neon color themes for nodes
            const colors = ['138, 43, 226', '0, 150, 255', '255, 140, 0'];
            this.baseColor = colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Soft boundaries
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // Interactive Repulsion/Parallax away from center based on mouse
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 150) {
                this.x -= dx * 0.015;
                this.y -= dy * 0.015;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.baseColor}, 0.85)`;
            ctx.shadowBlur = 8;
            ctx.shadowColor = `rgba(${this.baseColor}, 1)`;
            ctx.fill();
            ctx.shadowBlur = 0; // reset for lines
        }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        const isDark = document.body.classList.contains('dark-mode');

        // Check theme and adjust trailing background for beautiful trails
        ctx.globalCompositeOperation = 'source-over';
        if (isDark) {
            ctx.fillStyle = 'rgba(8, 10, 18, 0.25)'; // Deep elegant tech dark
        } else {
            ctx.fillStyle = 'rgba(253, 247, 244, 0.3)'; // Clean cream light
        }
        ctx.fillRect(0, 0, width, height);
        
        ctx.globalCompositeOperation = isDark ? 'screen' : 'multiply'; 

        time += 1;

        // Interactive dynamic offsets
        const mouseOffset = ((mouse.y / height) - 0.5) * 120;
        const scrollOffset = scrollY * 0.15;

        // ─── 1. DRAW HOLOGRAPHIC WAVES FIRST ───
        waves.forEach((wave, i) => {
            ctx.beginPath();
            
            ctx.lineWidth = i % 2 === 0 ? 2 : 1.5;
            ctx.strokeStyle = wave.color;

            let startY = (height / 2) + wave.yOffset + scrollOffset + mouseOffset;
            ctx.moveTo(0, startY);

            for (let x = 0; x <= width; x += 4) {
                // Interactive dynamic frequency shifting based on Mouse X
                const mouseFreqShift = ((mouse.x / width) - 0.5) * 1.5;
                
                const frequency1 = (x * wave.length) + (time * wave.speed) + mouseFreqShift;
                const frequency2 = (x * (wave.length * 1.5)) - (time * (wave.speed * 0.8));
                
                // Warp amplitude near the mouse location for fluid tactile response
                const distanceToMouseX = Math.abs(x - mouse.x);
                const interactionWarp = Math.max(0, 250 - distanceToMouseX) * 0.15 * ((mouse.y / height) - 0.5);

                const dynamicAmplitude = wave.amplitude + interactionWarp;
                
                const y = (height / 2) 
                    + wave.yOffset
                    + scrollOffset 
                    + (Math.sin(frequency1) * dynamicAmplitude) 
                    + (Math.cos(frequency2) * (dynamicAmplitude * 0.4))
                    + (mouseOffset * 0.3);
                
                ctx.lineTo(x, y);
            }

            ctx.shadowBlur = 18;
            ctx.shadowColor = wave.color.replace(/[\d.]+\)$/g, '0.8)'); // High glow

            ctx.stroke();
            ctx.shadowBlur = 0; // Reset
        });

        // ─── 2. DRAW DIGITAL ICONS / NODES ───
        ctx.globalCompositeOperation = 'source-over';
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // ─── 3. DRAW THIN CONNECTION LINES ───
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < connectionDistance) {
                    ctx.beginPath();
                    // Fine digital tech lines, fading outwards perfectly
                    const alpha = 0.25 * (1 - distance / connectionDistance);
                    // Blue-purpleish tinted lines
                    ctx.strokeStyle = `rgba(138, 43, 226, ${alpha})`; 
                    ctx.lineWidth = 0.6;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    animate();
});
