/**
 * Retro Modern Classic (IT Edition) — Retro Telemetry & Binary Code Node Canvas
 * Inspired by classic UNIX terminals, early hardware schematics, and vintage
 * monospace system monitors in warm retro colors.
 */

document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let animationFrameId;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    // Mouse tracking with smooth damping
    const mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };
    let scrollY = window.scrollY || 0;

    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
    }, { passive: true });

    window.addEventListener('scroll', () => {
        scrollY = window.scrollY || window.pageYOffset || 0;
    }, { passive: true });

    const isMobile = window.innerWidth < 768;
    const nodeCount = isMobile ? 18 : 34;
    const connectionDistance = isMobile ? 105 : 145;
    const techGlyphs = ['01', '10', '</>', '>_', '0x', '{}'];

    class TechNode {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.35;
            this.vy = (Math.random() - 0.5) * 0.35;
            this.isGlyph = Math.random() > 0.55; // Mix of monospace glyphs and square circuit nodes
            this.glyph = techGlyphs[Math.floor(Math.random() * techGlyphs.length)];
            this.boxSize = Math.random() * 3 + 3.5;
            this.variant = Math.floor(Math.random() * 3); // 0: primary, 1: secondary, 2: amber/gold
            this.alpha = Math.random() * 0.45 + 0.35;
            this.pulseSpeed = Math.random() * 0.02 + 0.01;
            this.pulsePhase = Math.random() * Math.PI * 2;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.pulsePhase += this.pulseSpeed;

            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;

            // Gentle cursor repulsion parallax
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 130 && dist > 0) {
                const force = (130 - dist) / 130;
                this.x -= (dx / dist) * force * 0.5;
                this.y -= (dy / dist) * force * 0.5;
            }
        }

        getColor(isDark, alpha) {
            if (isDark) {
                if (this.variant === 0) return `rgba(224, 122, 95, ${alpha})`;  // Luminous Terracotta
                if (this.variant === 1) return `rgba(129, 178, 154, ${alpha})`; // Vintage Sage
                return `rgba(242, 204, 143, ${alpha})`;                         // Golden Ochre
            } else {
                if (this.variant === 0) return `rgba(200, 90, 50, ${alpha})`;   // Burnt Terracotta
                if (this.variant === 1) return `rgba(71, 102, 75, ${alpha})`;   // Vintage Olive
                return `rgba(188, 108, 37, ${alpha})`;                          // Antique Amber
            }
        }

        draw(isDark) {
            const currentAlpha = Math.max(0.18, this.alpha + Math.sin(this.pulsePhase) * 0.18);
            const color = this.getColor(isDark, this.isGlyph ? currentAlpha * 0.72 : currentAlpha * 0.8);

            if (this.isGlyph) {
                ctx.save();
                ctx.font = '700 11px "Space Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = color;
                ctx.fillText(this.glyph, this.x, this.y);
                ctx.restore();
            } else {
                // Crisp square pixel circuit node with subtle outer frame
                const half = this.boxSize / 2;
                ctx.fillStyle = color;
                ctx.fillRect(Math.round(this.x - half), Math.round(this.y - half), this.boxSize, this.boxSize);

                const frameHalf = half + 3;
                ctx.strokeStyle = this.getColor(isDark, currentAlpha * 0.35);
                ctx.lineWidth = 1;
                ctx.strokeRect(
                    Math.round(this.x - frameHalf) + 0.5,
                    Math.round(this.y - frameHalf) + 0.5,
                    this.boxSize + 5,
                    this.boxSize + 5
                );
            }
        }
    }

    const techNodes = [];
    for (let i = 0; i < nodeCount; i++) {
        techNodes.push(new TechNode());
    }

    function animate() {
        if (scrollY > window.innerHeight * 1.3) {
            animationFrameId = requestAnimationFrame(animate);
            return;
        }

        animationFrameId = requestAnimationFrame(animate);

        const isDark = document.body.classList.contains('dark-mode');

        // Smooth mouse dampening
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        ctx.clearRect(0, 0, width, height);

        // 1. Draw dashed telemetry circuit links between nearby nodes
        for (let i = 0; i < techNodes.length; i++) {
            for (let j = i + 1; j < techNodes.length; j++) {
                const dx = techNodes[i].x - techNodes[j].x;
                const dy = techNodes[i].y - techNodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    const lineAlpha = (1 - dist / connectionDistance) * (isDark ? 0.22 : 0.16);
                    ctx.beginPath();
                    ctx.strokeStyle = isDark
                        ? `rgba(129, 178, 154, ${lineAlpha})`
                        : `rgba(71, 102, 75, ${lineAlpha})`;
                    ctx.lineWidth = 0.9;
                    ctx.setLineDash([4, 4]);
                    ctx.moveTo(techNodes[i].x, techNodes[i].y);
                    ctx.lineTo(techNodes[j].x, techNodes[j].y);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            }
        }

        // 2. Update & draw glyphs / pixel circuit nodes
        techNodes.forEach(node => {
            node.update();
            node.draw(isDark);
        });
    }

    animate();
});
