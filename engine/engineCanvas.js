/**
 * EngineCanvas - Handles canvas management, DPI scaling, and resizing.
 */
class EngineCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) throw new Error(`Canvas with ID ${canvasId} not found`);
        this.ctx = this.canvas.getContext('2d');
        this.viewScale = 1;
        
        this.initResize();
    }

    initResize() {
        // Gunakan ResizeObserver untuk mendeteksi perubahan ukuran kontainer secara real-time
        if (this.canvas.parentElement) {
            const observer = new ResizeObserver(() => {
                // Gunakan requestAnimationFrame untuk menghindari error "loop limit exceeded"
                requestAnimationFrame(() => this.resize());
            });
            observer.observe(this.canvas.parentElement);
        } else {
            window.addEventListener('resize', () => this.resize());
            setTimeout(() => this.resize(), 50);
        }
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        // Ambil ukuran dari parentElement agar canvas bisa mengisi ruang yang tersedia
        const parent = this.canvas.parentElement;
        const w = parent ? parent.clientWidth : this.canvas.clientWidth;
        const h = parent ? parent.clientHeight : this.canvas.clientHeight;
        
        if (w > 0 && h > 0) {
            if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
                // Set resolusi asli canvas
                this.canvas.width = w * dpr;
                this.canvas.height = h * dpr;
                
                // Pastikan style CSS canvas menutupi area 100%
                this.canvas.style.width = `${w}px`;
                this.canvas.style.height = `${h}px`;
                
                // Scale context untuk CSS pixels
                this.ctx.resetTransform();
                this.ctx.scale(dpr, dpr);
                
                // Skala dinamis untuk ukuran blueprint mesin
                const baseScale = Math.min(w / 600, h / 400) * 0.85;
                this.viewScale = Math.max(0.5, baseScale);
                
                // Bersihkan cache jika ukuran berubah drastis
                if (window.EngineVisualizer && typeof window.EngineVisualizer.clearCache === 'function') {
                    window.EngineVisualizer.clearCache();
                }
            }
        }
    }

    clear(color) {
        const { ctx, canvas } = this;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    drawGrid(color) {
        const { ctx, canvas } = this;
        const dpr = window.devicePixelRatio || 1;
        
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        
        const gridSize = 25 * dpr; // Ukuran grid sedikit diperbesar agar lebih rapi
        const hw = canvas.width / 2;
        const hh = canvas.height / 2;

        ctx.beginPath();
        
        // Gambar grid DARI TENGAH (center) agar presisi silang di titik kruk as
        
        // Garis Vertikal (Kanan dan Kiri dari tengah)
        for (let x = hw; x < canvas.width; x += gridSize) {
            ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height);
        }
        for (let x = hw; x > 0; x -= gridSize) {
            ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height);
        }
        
        // Garis Horizontal (Bawah dan Atas dari tengah)
        for (let y = hh; y < canvas.height; y += gridSize) {
            ctx.moveTo(0, y); ctx.lineTo(canvas.width, y);
        }
        for (let y = hh; y > 0; y -= gridSize) {
            ctx.moveTo(0, y); ctx.lineTo(canvas.width, y);
        }
        
        ctx.stroke();
        ctx.restore();
    }
}

window.EngineCanvas = EngineCanvas;
