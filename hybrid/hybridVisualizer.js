/**
 * HybridVisualizer - Blueprint Drawing Layer for Electric System Tab.
 * Handles all visual logic for electric motor, battery, and hybrid drivetrain schematics.
 */
class HybridVisualizer {
    static init() {
        try {
            const canvas = document.getElementById('hybrid-visualizer-canvas');
            if (!canvas) return;
            
            // Avoid re-initializing if already done
            if (this.canvas === canvas && this.ctx) {
                this.render();
                return;
            }

            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            
            if (this.resizeObserver) this.resizeObserver.disconnect();
            this.resizeObserver = new ResizeObserver(() => {
                requestAnimationFrame(() => this.resize());
            });
            this.resizeObserver.observe(canvas.parentElement);
            
            this.resize();
            this.render();
        } catch (err) {
            console.error("HybridVisualizer.init failed:", err);
        }
    }

    static resize() {
        if (!this.canvas || !this.ctx) return;
        const parent = this.canvas.parentElement;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = parent.clientWidth * dpr;
        this.canvas.height = parent.clientHeight * dpr;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.render();
    }

    static render() {
        const ctx = this.ctx;
        if (!ctx) return;
        const w = this.canvas.width / (window.devicePixelRatio || 1);
        const h = this.canvas.height / (window.devicePixelRatio || 1);

        // Clear
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.08)';
        ctx.lineWidth = 1;
        const gridSize = 30;
        for (let x = 0; x < w; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Center Label
        ctx.save();
        ctx.translate(w / 2, h / 2);
        
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.font = 'bold 48px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, -30);

        ctx.fillStyle = '#1e3a5f';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        // Removed letterSpacing as it might not be supported in all environments
        ctx.fillText('ELECTRIC SYSTEM BLUEPRINT', 0, 20);

        ctx.fillStyle = '#334155';
        ctx.font = '11px "Segoe UI", sans-serif';
        ctx.fillText('Motor & Battery Architecture', 0, 42);

        ctx.restore();
    }

    static destroy() {
        if (this.resizeObserver) this.resizeObserver.disconnect();
    }
}

window.HybridVisualizer = HybridVisualizer;
