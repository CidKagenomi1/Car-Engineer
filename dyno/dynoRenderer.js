/**
 * Dyno Canvas Rendering
 */

class DynoRenderer {
    static init() {
        this.canvas = safeGetElement('dyno-canvas', 'Dyno');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
    }

    static resize() {
        if (this.canvas && this.canvas.parentElement) {
            const rect = this.canvas.parentElement.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            this.drawGrid();
        }
    }

    static drawGrid() {
        const { canvas, ctx } = this;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;

        for (let i = 0; i <= 10; i++) {
            let x = (i / 10) * canvas.width;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
            let y = (i / 10) * canvas.height;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }
    }

    static drawSmoothCurve(points, color, shadowColor = color) {
        if (points.length < 2) return;
        const ctx = this.ctx;
        
        ctx.strokeStyle = color;
        ctx.shadowColor = shadowColor;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        
        if (points.length <= 2) {
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
            ctx.stroke();
            return;
        }
        
        const resolution = 5;
        ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[Math.max(0, i - 1)];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[Math.min(points.length - 1, i + 2)];
            
            for (let t = 0.01; t <= 1; t += 1 / resolution) {
                const t2 = t * t;
                const t3 = t2 * t;
                const x = 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
                const y = 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    static drawFrame(hpPoints, torquePoints, maxRPM) {
        this.drawGrid();
        
        let maxVal = 500;
        hpPoints.forEach(p => { if(p.y > maxVal) maxVal = p.y; });
        torquePoints.forEach(p => { if(p.y > maxVal) maxVal = p.y; });
        maxVal = Math.ceil(maxVal / 100) * 100;

        const scaleX = this.canvas.width / maxRPM;
        const scaleY = this.canvas.height / maxVal;

        const tCanvas = torquePoints.map(p => ({ x: p.x * scaleX, y: this.canvas.height - (p.y * scaleY) }));
        const hCanvas = hpPoints.map(p => ({ x: p.x * scaleX, y: this.canvas.height - (p.y * scaleY) }));

        this.drawSmoothCurve(tCanvas, '#3b82f6', 'rgba(59, 130, 246, 0.5)');
        this.drawSmoothCurve(hCanvas, '#ef4444', 'rgba(239, 68, 68, 0.5)');
    }
}

window.DynoRenderer = DynoRenderer;
