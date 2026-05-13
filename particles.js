class ParticleBackground {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 20;
        this.colors = ['#ffb7c5', '#b2e2f2', '#c1e1c1', '#ffdab9', '#dcd0ff'];
        
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }

    init() {
        this.resize();
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(this.createParticle());
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            size: Math.random() * 60 + 40,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.01,
            opacity: Math.random() * 0.3 + 0.1
        };
    }

    drawPuzzlePiece(ctx, x, y, size, rotation, color, opacity) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        
        // Simple jigsaw-like shape (square with rounded "tabs")
        const tabSize = size * 0.2;
        ctx.beginPath();
        ctx.moveTo(-size/2, -size/2);
        
        // Top edge with tab
        ctx.lineTo(-tabSize/2, -size/2);
        ctx.arc(0, -size/2, tabSize/2, Math.PI, 0, false);
        ctx.lineTo(size/2, -size/2);
        
        // Right edge
        ctx.lineTo(size/2, -tabSize/2);
        ctx.arc(size/2, 0, tabSize/2, -Math.PI/2, Math.PI/2, false);
        ctx.lineTo(size/2, size/2);
        
        // Bottom edge
        ctx.lineTo(tabSize/2, size/2);
        ctx.arc(0, size/2, tabSize/2, 0, Math.PI, false);
        ctx.lineTo(-size/2, size/2);
        
        // Left edge
        ctx.lineTo(-size/2, tabSize/2);
        ctx.arc(-size/2, 0, tabSize/2, Math.PI/2, -Math.PI/2, true);
        ctx.lineTo(-size/2, -size/2);
        
        ctx.fill();
        ctx.restore();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.rotation += p.rotationSpeed;
            
            // Screen wrap
            if (p.x < -p.size) p.x = this.canvas.width + p.size;
            if (p.x > this.canvas.width + p.size) p.x = -p.size;
            if (p.y < -p.size) p.y = this.canvas.height + p.size;
            if (p.y > this.canvas.height + p.size) p.y = -p.size;
            
            this.drawPuzzlePiece(this.ctx, p.x, p.y, p.size, p.rotation, p.color, p.opacity);
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Start background when script loads
window.addEventListener('DOMContentLoaded', () => {
    new ParticleBackground();
});
