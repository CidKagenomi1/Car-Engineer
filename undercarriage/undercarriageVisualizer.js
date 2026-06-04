/**
 * UndercarriageVisualizer - Dynamic Blueprint for Chassis & Powertrain
 */
class UndercarriageVisualizer {
    static init() {
        try {
            const canvas = document.getElementById('undercarriage-visualizer-canvas');
            if (!canvas) return;

            // Prevent double init
            if (this.canvas === canvas && this.ctx) {
                this.render();
                return;
            }

            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            
            this.colors = {
                bg: '#0a1122',
                grid: 'rgba(59, 130, 246, 0.15)',
                outline: '#3b82f6',
                moving: '#93c5fd',
                accent: '#ef4444',
                carbon: '#fbbf24',
                drivenFill: 'rgba(16, 185, 129, 0.85)',
                drivenStroke: '#34d399',
                freeFill: 'rgba(15, 23, 42, 0.95)'
            };

            this.phase = 0;
            this.lastTime = performance.now();
            this.animationFrameId = null;

            // Use ResizeObserver for stable layout
            if (this.resizeObserver) this.resizeObserver.disconnect();
            this.resizeObserver = new ResizeObserver(() => {
                requestAnimationFrame(() => this.resize());
            });
            this.resizeObserver.observe(canvas.parentElement);

            this.resize();
            this.start();

            // Bind change events for all relevant inputs
            ['drive-type', 'brake-type', 'steer-4ws', 'transmission', 'gear-count', 'steering-type', 'chassis-type'].forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.removeEventListener('change', this.handleConfigChange);
                    el.addEventListener('change', this.handleConfigChange);
                }
            });

            // FORCE INITIAL RENDER
            this.render();
        } catch (err) {
            console.error("UndercarriageVisualizer.init failed:", err);
        }
    }

    static handleConfigChange = () => {
        this.render();
        if (window.calculateSpecs) calculateSpecs();
    }



    static resize() {
        if (!this.canvas || !this.ctx) return;
        const parent = this.canvas.parentElement;
        const w = parent ? parent.clientWidth : 600;
        const h = parent ? parent.clientHeight : 800;
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        
        this.ctx.resetTransform();
        this.ctx.scale(dpr, dpr);
        
        const baseScale = Math.min(w / 400, h / 600) * 0.9;
        this.scale = baseScale;
        this.render();
    }

    static start() {
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        this.lastTime = performance.now();
        const loop = (currentTime) => {
            const dt = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;
            
            let rpm = window.AppState?.engine?.rpm || 3000;
            this.phase += (rpm / 60) * dt;

            this.render();
            this.animationFrameId = requestAnimationFrame(loop);
        };
        this.animationFrameId = requestAnimationFrame(loop);
    }

    static getConfig() {
        return {
            driveType: document.getElementById('drive-type')?.value || 'rwd',
            chassisType: document.getElementById('chassis-type')?.value || '',
            brakeType: document.getElementById('brake-type')?.value || 'disc',
            has4ws: document.getElementById('steer-4ws')?.checked || false,
            transmission: document.getElementById('transmission')?.value || 'mt',
            gearCount: parseInt(document.getElementById('gear-count')?.value) || 6,
            steeringType: document.getElementById('steering-type')?.value || 'eps'
        };
    }

    static render() {
        const { ctx, canvas, scale } = this;
        if (!ctx || !canvas) return;

        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);

        // Clear Background
        ctx.fillStyle = this.colors.bg;
        ctx.fillRect(0, 0, w, h);
        
        // Gambar Grid
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = w/2; x < w; x += 30) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let x = w/2; x > 0; x -= 30) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let y = h/2; y < h; y += 30) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        for (let y = h/2; y > 0; y -= 30) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();

        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(scale, scale);

        const config = this.getConfig();
        const isFwdDriven = ['fwd', 'awd'].includes(config.driveType);
        const isRwdDriven = ['rwd', 'awd'].includes(config.driveType);

        // Komponen Utama
        this.drawChassis(ctx, config.chassisType);
        this.drawPowertrain(ctx, config.driveType);
        
        // Gandar Depan
        ctx.save(); ctx.translate(0, -180); this.drawAxle(ctx, config, true, isFwdDriven); ctx.restore();
        
        // Gandar Belakang
        ctx.save(); ctx.translate(0, 160); this.drawAxle(ctx, config, config.has4ws, isRwdDriven); ctx.restore();

        // Transmission HUD
        this.drawTransmissionHUD(ctx, config.transmission, config.gearCount);

        ctx.restore();
    }

    static drawChassis(ctx, type) {
        if (!type) return;
        const c = this.colors;

        if (type === 'carbon' || type === 'monocoque') {
            // 1. CARBON WEAVE PATTERN (Simulation using lines)
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(-70, -120);
            ctx.bezierCurveTo(-90, -180, -90, -220, -110, -260); // Front taper
            ctx.lineTo(110, -260);
            ctx.bezierCurveTo(90, -220, 90, -180, 70, -120);
            ctx.lineTo(70, 120);
            ctx.bezierCurveTo(90, 180, 90, 220, 110, 260); // Rear taper
            ctx.lineTo(-110, 260);
            ctx.bezierCurveTo(-90, 220, -90, 180, -70, 120);
            ctx.closePath();
            
            // Fill with dark "carbon" gray
            ctx.fillStyle = '#0f172a';
            ctx.fill();
            
            // Draw Weave Texture (Subtle diagonal lines)
            ctx.clip();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.05)';
            ctx.lineWidth = 1;
            for(let i = -400; i < 400; i += 4) {
                ctx.beginPath(); ctx.moveTo(i, -300); ctx.lineTo(i + 600, 300); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(i, 300); ctx.lineTo(i + 600, -300); ctx.stroke();
            }
            ctx.restore();

            // 2. MONOCOQUE OUTLINE (Gold/Carbon accent)
            ctx.strokeStyle = c.carbon;
            ctx.lineWidth = 2;
            ctx.stroke();

            // 3. FRONT ALUMINUM SUBFRAME (Crash Box)
            ctx.strokeStyle = '#60a5fa';
            ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
            ctx.beginPath();
            ctx.moveTo(-50, -260); ctx.lineTo(-60, -320); ctx.lineTo(60, -320); ctx.lineTo(50, -260);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            
            // Honeycomb detail
            ctx.lineWidth = 0.5;
            for(let y = -315; y < -265; y += 8) {
                ctx.beginPath(); ctx.moveTo(-55, y); ctx.lineTo(55, y); ctx.stroke();
            }

            // 4. REAR TUBULAR CRADLE
            ctx.strokeStyle = '#60a5fa';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-60, 260); ctx.lineTo(-80, 340); ctx.lineTo(80, 340); ctx.lineTo(60, 260);
            ctx.stroke();
            // X-Bracing
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(-60, 260); ctx.lineTo(80, 340); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(60, 260); ctx.lineTo(-80, 340); ctx.stroke();

            // 5. PUSHROD SUSPENSION (Inboard)
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 2;
            // Front Pushrods
            ctx.beginPath(); ctx.moveTo(-90, -180); ctx.lineTo(-30, -220); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(90, -180); ctx.lineTo(30, -220); ctx.stroke();
            // Rear Pushrods
            ctx.beginPath(); ctx.moveTo(-90, 160); ctx.lineTo(-30, 220); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(90, 160); ctx.lineTo(30, 220); ctx.stroke();

            // 6. ENGINEERING CALLOUTS
            ctx.font = 'bold 8px monospace';
            ctx.fillStyle = c.carbon;
            ctx.textAlign = 'left';
            
            // Front Callout
            ctx.fillText('FRONT CRASH STRUCTURE', 70, -300);
            ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 0.5;
            ctx.beginPath(); ctx.moveTo(55, -290); ctx.lineTo(65, -297); ctx.stroke();

            // Monocoque Callout
            ctx.fillText('CARBON MONOCOQUE TUB', 120, -50);
            ctx.beginPath(); ctx.moveTo(100, -55); ctx.lineTo(115, -55); ctx.stroke();

            // Rear Callout
            ctx.fillText('TUBULAR ENGINE CRADLE', 90, 320);
            ctx.beginPath(); ctx.moveTo(70, 310); ctx.lineTo(85, 317); ctx.stroke();
        } else {
            // Basic chassis for Steel/Aluminum/Unibody/Spaceframe
            // Ladder frame (steel) is darker gray, others (aluminum/monocoque if not carbon) are lighter
            ctx.strokeStyle = (type === 'steel' || type === 'ladder') ? '#94a3b8' : '#e2e8f0';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.rect(-60, -220, 120, 440);
            ctx.stroke();
            
            if (type === 'steel') {
                // Ladder frame style
                ctx.beginPath();
                ctx.moveTo(-60, -100); ctx.lineTo(60, -100);
                ctx.moveTo(-60, 100); ctx.lineTo(60, 100);
                ctx.stroke();
            }
        }
    }

    static drawTransmissionHUD(ctx, type, gears) {
        ctx.save();
        ctx.translate(140, -180); 
        const c = this.colors;
        
        ctx.fillStyle = 'rgba(10, 17, 34, 0.9)'; ctx.strokeStyle = c.outline; ctx.lineWidth = 2;
        this.roundRect(ctx, -40, -40, 80, 80, 6, true);

        ctx.fillStyle = c.moving; ctx.font = 'bold 9px "Inter", monospace'; ctx.textAlign = 'center';
        let transName = type === 'mt' ? 'MANUAL' : type === 'at' ? 'AUTO' : type === 'dct' ? 'DCT' : type === 'amt' ? 'AMT' : 'CVT';
        ctx.fillText(`${transName} - ${gears} SPD`, 0, 32);

        ctx.strokeStyle = c.outline; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.translate(0, -5);

        if (type === 'mt') {
            let nodesTop = []; let nodesBot = [];
            if (gears == 5) { nodesTop = ['1', '3', '5']; nodesBot = ['2', '4', 'R']; } 
            else if (gears == 6) { nodesTop = ['R', '1', '3', '5']; nodesBot = ['', '2', '4', '6']; } 
            else {
                nodesTop = ['R']; nodesBot = [''];
                for(let i=1; i<=gears; i++) {
                    if (i % 2 !== 0) nodesTop.push(i.toString()); else nodesBot.push(i.toString());
                }
                while(nodesBot.length < nodesTop.length) nodesBot.push('');
            }
            const cols = nodesTop.length; const spacing = 14; const rowH = 12; const startX = -((cols-1) * spacing) / 2;
            ctx.beginPath(); ctx.moveTo(startX, 0); ctx.lineTo(startX + (cols-1)*spacing, 0); ctx.stroke();
            ctx.font = 'bold 10px monospace'; ctx.fillStyle = c.moving;
            for(let i=0; i<cols; i++) {
                let x = startX + (i * spacing); let hasTop = nodesTop[i] !== ''; let hasBot = nodesBot[i] !== '';
                ctx.beginPath(); ctx.moveTo(x, hasTop ? -rowH : 0); ctx.lineTo(x, hasBot ? rowH : 0); ctx.stroke();
                if (hasTop) ctx.fillText(nodesTop[i], x, -rowH - 4); if (hasBot) ctx.fillText(nodesBot[i], x, rowH + 10);
            }
        } else if (type === 'dct' || type === 'amt') {
            ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(8, -8); ctx.lineTo(0, -8); ctx.lineTo(0, 2); ctx.lineTo(8, 2); ctx.lineTo(8, 12);
            ctx.moveTo(8, 12); ctx.lineTo(-6, 12); ctx.moveTo(-6, 4); ctx.lineTo(-6, 20); ctx.stroke();
            ctx.font = 'bold 10px monospace'; ctx.fillStyle = c.moving; ctx.textAlign = 'left';
            ctx.fillText('P', 14, -14); ctx.fillText('R', 14, -4); ctx.fillText('N', 14, 6); ctx.fillText('D', 14, 16);
            ctx.textAlign = 'right'; ctx.fillText('+', -10, 8); ctx.fillText('-', -10, 20);
        } else {
            ctx.beginPath(); ctx.moveTo(-4, -18); ctx.lineTo(-4, type === 'cvt' ? 22 : 12); ctx.moveTo(-4, -18); ctx.lineTo(2, -18); ctx.stroke();
            ctx.font = 'bold 10px monospace'; ctx.fillStyle = c.moving; ctx.textAlign = 'left';
            ctx.fillText('P', 6, -14); ctx.fillText('R', 6, -4); ctx.fillText('N', 6, 6); ctx.fillText('D', 6, 16);
            if (type === 'cvt') ctx.fillText('L', 6, 26);
        }
        ctx.restore();
    }

    static drawPowertrain(ctx, driveType) {
        const c = this.colors; ctx.lineJoin = 'round';
        if (driveType === 'fwd') {
            ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2.5;
            ctx.beginPath(); this.roundRect(ctx, -50, -210, 80, 45, 4, true); 
            ctx.fillStyle = 'rgba(59, 130, 246, 0.15)'; ctx.beginPath(); this.roundRect(ctx, 30, -210, 30, 45, 4, true);
        } else {
            ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2.5;
            ctx.beginPath(); this.roundRect(ctx, -25, -250, 50, 75, 4, true); 
            ctx.fillStyle = 'rgba(59, 130, 246, 0.15)'; ctx.beginPath(); ctx.moveTo(-20, -175); ctx.lineTo(20, -175); ctx.lineTo(12, -90); ctx.lineTo(-12, -90); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = c.moving; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -this.phase * 20;
            ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, 160); ctx.stroke(); ctx.setLineDash([]);
            if (driveType === 'awd') {
                ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2.5;
                ctx.beginPath(); this.roundRect(ctx, -18, -90, 36, 30, 3, true);
                ctx.strokeStyle = c.moving; ctx.lineWidth = 3.5; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -this.phase * 20;
                ctx.beginPath(); ctx.moveTo(15, -75); ctx.lineTo(25, -75); ctx.lineTo(25, -180); ctx.stroke(); ctx.setLineDash([]);
            }
        }
    }

    static drawAxle(ctx, config, hasSteering, isDriven) {
        const c = this.colors; const trackWidth = 110; 
        if (isDriven || config.driveType !== 'fwd') {
            ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2.5;
            ctx.beginPath(); this.roundRect(ctx, -20, -15, 40, 30, 4, true);
        } else {
            ctx.strokeStyle = c.outline; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(-trackWidth, 0); ctx.lineTo(trackWidth, 0); ctx.stroke();
        }

        ctx.strokeStyle = isDriven ? c.moving : 'rgba(147, 197, 253, 0.3)'; ctx.lineWidth = 4;
        if (isDriven) { ctx.setLineDash([8, 6]); ctx.lineDashOffset = -this.phase * 20; }
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-trackWidth, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(trackWidth, 0); ctx.stroke();
        ctx.setLineDash([]);

        if (hasSteering) {
            ctx.save();
            ctx.translate(0, 24); // Posisi Y steering rack
            this.drawSteeringRack(ctx, config.steeringType);
            
            // Tie Rods
            ctx.strokeStyle = c.accent; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-45, 0); ctx.lineTo(-trackWidth + 10, 0); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(trackWidth - 10, 0); ctx.stroke();
            
            // Tie Rod End
            ctx.fillStyle = c.accent;
            ctx.beginPath(); ctx.arc(-trackWidth + 10, 0, 3, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(trackWidth - 10, 0, 3, 0, Math.PI*2); ctx.fill();
            ctx.restore();
        }

        this.drawWishbone(ctx, -trackWidth + 20, 0, -1);
        this.drawWishbone(ctx, trackWidth - 20, 0, 1);
        this.drawWheel(ctx, -trackWidth - 15, 0, config.brakeType, -1, isDriven);
        this.drawWheel(ctx, trackWidth + 15, 0, config.brakeType, 1, isDriven);
    }

    static drawSteeringRack(ctx, type) {
        const c = this.colors;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';

        // 1. Bellows/Boots
        ctx.strokeStyle = c.outline; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            let offset = i * 3;
            ctx.moveTo(-45 + offset, -4); ctx.lineTo(-45 + offset, 4);
            ctx.moveTo(33 + offset, -4); ctx.lineTo(33 + offset, 4);
        }
        ctx.stroke();

        // 2. Main Housing
        ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2;
        ctx.beginPath(); this.roundRect(ctx, -30, -3, 60, 6, 2, true);

        // 3. Pinion Shaft
        if (type !== 'steer-by-wire') {
            ctx.beginPath(); ctx.moveTo(-15, -3); ctx.lineTo(-22, -15); ctx.lineTo(-16, -18); ctx.lineTo(-9, -3); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(-15, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 4. Spesifik Tipe
        if (type === 'hps' || type === 'ehps') {
            ctx.strokeStyle = c.moving; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-15, -5); ctx.bezierCurveTo(-10, -15, 10, -15, 15, -3);
            ctx.moveTo(-12, -5); ctx.bezierCurveTo(0, -20, 20, -10, 25, -3); ctx.stroke();
            if (type === 'ehps') {
                ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 1.5;
                ctx.beginPath(); this.roundRect(ctx, 5, -12, 10, 8, 2, true);
            }
        } else if (type === 'eps') {
            ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.lineWidth = 2;
            ctx.beginPath(); this.roundRect(ctx, 5, -8, 20, 10, 2, true);
            ctx.lineWidth = 1; ctx.beginPath();
            ctx.moveTo(10, -8); ctx.lineTo(10, 2); ctx.moveTo(15, -8); ctx.lineTo(15, 2); ctx.moveTo(20, -8); ctx.lineTo(20, 2);
            ctx.stroke();
        } else if (type === 'steer-by-wire') {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'; ctx.strokeStyle = c.accent; ctx.lineWidth = 2;
            ctx.beginPath(); this.roundRect(ctx, -15, -6, 30, 12, 3, true);
            ctx.strokeStyle = c.moving; ctx.setLineDash([2, 2]);
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -20); ctx.stroke(); ctx.setLineDash([]);
        }
    }

    static drawWishbone(ctx, x, y, flipX) {
        ctx.save();
        ctx.translate(x, y); ctx.scale(flipX, 1);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.05)'; ctx.strokeStyle = this.colors.outline; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, -20); ctx.lineTo(40, 20); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    static drawWheel(ctx, x, y, brakeType, flipX, isDriven) {
        const c = this.colors;
        ctx.save();
        ctx.translate(x, y); ctx.scale(flipX, 1);
        ctx.fillStyle = isDriven ? c.drivenFill : c.freeFill; ctx.strokeStyle = isDriven ? c.drivenStroke : c.outline; ctx.lineWidth = 2.5;
        ctx.beginPath(); this.roundRect(ctx, -15, -45, 30, 90, 6, true);
        ctx.strokeStyle = isDriven ? 'rgba(16, 185, 129, 0.4)' : 'rgba(59, 130, 246, 0.3)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-5, -40); ctx.lineTo(-5, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(5, -40); ctx.lineTo(5, 40); ctx.stroke();
        ctx.fillStyle = c.bg; ctx.strokeStyle = c.outline; ctx.beginPath(); this.roundRect(ctx, -5, -20, 10, 40, 2, true);
        let brakeColor = c.accent; let showDisc = true;
        if (brakeType === 'drum') { showDisc = false; brakeColor = 'rgba(147, 197, 253, 0.5)'; } 
        else if (brakeType.includes('carbon')) { brakeColor = c.carbon; }
        if (showDisc) {
            ctx.fillStyle = c.bg; ctx.strokeStyle = brakeColor; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(5, -15); ctx.quadraticCurveTo(12, -15, 12, 0); ctx.quadraticCurveTo(12, 15, 5, 15); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = brakeColor; ctx.beginPath(); this.roundRect(ctx, 5, -15, 6, 30, 2, true);
        }
        ctx.restore();
    }

    static roundRect(ctx, x, y, width, height, radius, fill = false) {
        ctx.beginPath(); ctx.moveTo(x + radius, y); ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius); ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height); ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius); ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y); ctx.closePath();
        if (fill) ctx.fill(); ctx.stroke();
    }

    static destroy() {
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        if (this.resizeObserver) this.resizeObserver.disconnect();
    }
}

window.UndercarriageVisualizer = UndercarriageVisualizer;
