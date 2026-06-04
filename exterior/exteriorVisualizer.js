/**
 * ExteriorVisualizer - Dynamic Wind Tunnel & Aero Blueprint
 */
class ExteriorVisualizer {
    static init() {
        try {
            this.canvas = document.getElementById('exterior-visualizer-canvas');
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');
            
            this.colors = {
                bg: '#0a1122',
                grid: 'rgba(59, 130, 246, 0.15)',
                outline: '#3b82f6',
                carBody: 'rgba(15, 23, 42, 0.8)',
                wind: 'rgba(147, 197, 253, 0.6)', 
                downforce: '#10b981', 
                drag: '#ef4444'       
            };

            this.phase = 0;
            this.lastTime = performance.now();
            this.animationFrameId = null;

            this.resize();
            window.addEventListener('resize', () => this.resize());
            this.start();
        } catch (err) {
            console.error("ExteriorVisualizer.init failed:", err);
        }
    }

    static resize() {
        if (!this.canvas) return;
        const parent = this.canvas.parentElement;
        const w = parent ? parent.clientWidth : 600;
        const h = parent ? parent.clientHeight : 400;
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        
        this.ctx.resetTransform();
        this.ctx.scale(dpr, dpr);
        
        const baseScale = Math.min(w / 600, h / 300) * 0.9;
        this.scale = baseScale;
    }

    static start() {
        if (this.animationFrameId) return;
        this.lastTime = performance.now();
        const loop = (currentTime) => {
            const dt = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;
            this.phase += 150 * dt; 
            this.render();
            this.animationFrameId = requestAnimationFrame(loop);
        };
        this.animationFrameId = requestAnimationFrame(loop);
    }

    static getConfig() {
        const root = document.getElementById('exterior-tab');
        if (!root) return { frontAero: 'none', rearAero: 'none', underAero: 'exposed', material: 'steel' };
        return {
            frontAero: root.querySelector('#aero-front')?.value || 'none',
            rearAero: root.querySelector('#aero-rear')?.value || 'none',
            underAero: root.querySelector('#aero-under')?.value || 'exposed',
            material: root.querySelector('#body-material')?.value || 'steel'
        };
    }

    static render() {
        const { ctx, canvas, scale } = this;
        if (!ctx) return;
        const w = canvas.width / (window.devicePixelRatio || 1);
        const h = canvas.height / (window.devicePixelRatio || 1);

        const config = this.getConfig();
        const chassis = document.getElementById('chassis-type')?.value || '';
        const isMonocoque = chassis === 'monocoque';

        // Remove any leftover SVG overlay from previous session
        const oldOverlay = document.getElementById('monocoque-svg-overlay');
        if (oldOverlay) oldOverlay.remove();

        // Canvas background & grid (same for all chassis)
        ctx.fillStyle = this.colors.bg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < w; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let y = 0; y < h; y += 40) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();

        ctx.save();
        ctx.translate(w / 2, h / 2 + 20);
        ctx.scale(scale, scale);

        this.drawAeroParts(ctx, config);
        this.drawAdvancedChassis(ctx, chassis);
        this.drawWindTunnel(ctx, config);
        this.drawAeroArrows(ctx, config);
        ctx.restore();

        this.drawAeroHUD(ctx, config, w, h);
        this.updateMaterialPreview(config.material);
    }

    static drawAeroHUD(ctx, config, w, h) {
        let drag = 0.28; 
        let dfFront = 12;
        let dfRear = 28;

        if (config.frontAero.includes('splitter')) { drag += 0.015; dfFront += 85; }
        if (config.frontAero === 'canards') { drag += 0.025; dfFront += 135; }
        if (config.rearAero === 'ducktail') { drag += 0.015; dfRear += 95; }
        if (config.rearAero === 'gt-wing') { drag += 0.065; dfRear += 385; }
        if (config.rearAero === 'active') { drag += 0.045; dfRear += 485; }
        
        if (config.underAero === 'flat') { drag -= 0.025; dfFront += 25; dfRear += 25; }
        if (config.underAero === 'diffuser') { drag -= 0.015; dfRear += 175; }
        if (config.underAero === 'vacuum') { 
            drag += 0.045; 
            dfFront += 190; 
            dfRear += 560; 
        }

        const totalDF = dfFront + dfRear;
        const balanceF = Math.round((dfFront / totalDF) * 100) || 0;
        const balanceR = 100 - balanceF;

        const x = 30;
        const y = 30;
        const pw = 230; 
        const ph = 175; 

        ctx.fillStyle = 'rgba(10, 17, 34, 0.95)';
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x, y, pw, ph, 2);
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        const b = 12;
        ctx.beginPath(); ctx.moveTo(x, y + b); ctx.lineTo(x, y); ctx.lineTo(x + b, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + pw, y + ph - b); ctx.lineTo(x + pw, y + ph); ctx.lineTo(x + pw - b, y + ph); ctx.stroke();

        ctx.fillStyle = '#60a5fa';
        ctx.font = 'bold 9px "Inter", monospace';
        ctx.fillText('LIVE AERO DATA ACQUISITION', x + 15, y + 22);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.fillRect(x + 5, y + 28, pw - 10, 1);

        const drawStat = (label, val, unit, color, py, glow = false) => {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(label, x + 15, py);

            if (glow) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = color;
            }
            ctx.fillStyle = color;
            ctx.font = 'bold 18px monospace';
            ctx.fillText(val, x + 15, py + 24); 
            ctx.shadowBlur = 0; 

            ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
            ctx.font = '9px monospace';
            const valW = ctx.measureText(val).width;
            ctx.fillText(unit, x + 15 + valW + 15, py + 24); // Increased spacing to +15
        };

        drawStat('DRAG COEFFICIENT', drag.toFixed(2), 'Cd', '#f1f5f9', y + 58);
        drawStat('TOTAL DOWNFORCE', Math.round(totalDF), 'kg @ 200kph', '#10b981', y + 105, true);
        
        const barY = y + 135;
        const barW = pw - 30;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(`AERO BALANCE (F/R)`, x + 15, barY + 5);
        ctx.textAlign = 'right';
        ctx.fillText(`${balanceF}% / ${balanceR}%`, x + pw - 15, barY + 5);
        ctx.textAlign = 'left';

        ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
        ctx.fillRect(x + 15, barY + 12, barW, 6);
        const splitX = barW * (balanceF/100);
        ctx.fillStyle = '#3b82f6'; ctx.fillRect(x + 15, barY + 12, splitX, 6);
        ctx.fillStyle = '#60a5fa'; ctx.fillRect(x + 15 + splitX, barY + 12, barW - splitX, 6);

        const dotAlpha = 0.4 + Math.sin(this.phase * 0.05) * 0.6;
        ctx.fillStyle = `rgba(16, 185, 129, ${dotAlpha})`;
        ctx.beginPath(); ctx.arc(x + pw - 15, y + 20, 3.5, 0, Math.PI*2); ctx.fill();
    }

    /**
     * Dispatcher — routes to the correct chassis drawing function based on type.
     * chassis value matches the <select id="chassis-type"> option values.
     */
    static drawAdvancedChassis(ctx, type) {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        switch (type) {
            case 'ladder':      this.drawLadderFrame(ctx);         break;
            case 'unibody':     this.drawUnibody(ctx);             break;
            case 'spaceframe':  this.drawTubularSpaceframe(ctx);   break;
            case 'monocoque':   this.drawHypercarMonocoque(ctx);   break;
            default:            this.drawUnibody(ctx);             break;
        }
        ctx.restore();
    }

    // 1. LADDER FRAME (Truck / Offroad)
    static drawLadderFrame(ctx) {
        const c = this.colors;
        // Main chassis rails
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.strokeRect(-180, 15, 360, 15);
        // Cross members
        for (let i = -140; i < 150; i += 60) {
            ctx.beginPath(); ctx.moveTo(i, 15); ctx.lineTo(i, 30); ctx.stroke();
        }
        // Cabin outline
        ctx.fillStyle = c.carBody;
        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-100, 15); ctx.lineTo(-100, -22);
        ctx.lineTo(-70, -52); ctx.lineTo(50, -52);
        ctx.lineTo(80, -22); ctx.lineTo(80, 15);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Windscreen line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-65, -22); ctx.lineTo(-48, -46);
        ctx.lineTo(36, -46); ctx.lineTo(50, -22);
        ctx.stroke();
        // Wheels (simple)
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
        [[-130, 30], [130, 30]].forEach(([wx, wy]) => {
            ctx.beginPath(); ctx.arc(wx, wy + 8, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
    }

    // 2. UNIBODY (Modern Sedan/Coupe)
    static drawUnibody(ctx) {
        const c = this.colors;
        // Body shell
        ctx.fillStyle = c.carBody;
        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-180, 35); ctx.lineTo(-180, 10);
        ctx.quadraticCurveTo(-150, -10, -110, -15);
        ctx.lineTo(-50, -25);
        ctx.quadraticCurveTo(-10, -75, 40, -75);
        ctx.lineTo(80, -75);
        ctx.quadraticCurveTo(140, -60, 170, -25);
        ctx.lineTo(210, -20); ctx.lineTo(220, 10); ctx.lineTo(210, 35);
        ctx.lineTo(160, 35); ctx.arc(120, 35, 40, 0, Math.PI, true);
        ctx.lineTo(-90, 35); ctx.arc(-130, 35, 40, 0, Math.PI, true);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Greenhouse / windows
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-40, -25); ctx.quadraticCurveTo(0, -65, 40, -65);
        ctx.lineTo(75, -65); ctx.quadraticCurveTo(130, -50, 155, -25);
        ctx.lineTo(60, -25); ctx.lineTo(60, -65);
        ctx.moveTo(60, -25); ctx.lineTo(-40, -25);
        ctx.stroke();
    }

    // 3. TUBULAR SPACEFRAME (F1 / Exposed Mechanical)
    static drawTubularSpaceframe(ctx) {
        const c = this.colors;
        
        // Mathematical transform to map F1 blueprint SVG coordinates into canvas visualizer space.
        // Center: (340, 205) -> (0, 30)
        const mapX = (x) => (x - 340) * 0.55;
        const mapY = (y) => (y - 205) * 0.7 + 30;

        // Draw Truss helper
        ctx.strokeStyle = '#ef4444'; // Spaceframe signature red tubes
        ctx.lineWidth = 1.3;
        const drawTruss = (x1, y1, x2, y2) => {
            ctx.beginPath();
            ctx.moveTo(mapX(x1), mapY(y1));
            ctx.lineTo(mapX(x2), mapY(y2));
            ctx.stroke();
        };

        // 1. Siluet Luar Bodi (Outer Shell)
        ctx.strokeStyle = '#3b82f6'; // Neon blue for the outer body streamline
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(mapX(30), mapY(205));
        ctx.lineTo(mapX(30), mapY(175));
        ctx.lineTo(mapX(60), mapY(170));
        ctx.bezierCurveTo(mapX(100), mapY(165), mapX(140), mapY(155), mapX(180), mapY(150));
        ctx.lineTo(mapX(240), mapY(145));
        ctx.bezierCurveTo(mapX(280), mapY(140), mapX(310), mapY(125), mapX(330), mapY(105));
        ctx.lineTo(mapX(345), mapY(105));
        ctx.lineTo(mapX(360), mapY(85));
        ctx.lineTo(mapX(395), mapY(85));
        ctx.lineTo(mapX(405), mapY(60));
        ctx.lineTo(mapX(435), mapY(60));
        ctx.lineTo(mapX(440), mapY(70));
        ctx.lineTo(mapX(580), mapY(80));
        ctx.lineTo(mapX(580), mapY(50));
        ctx.lineTo(mapX(650), mapY(50));
        ctx.lineTo(mapX(645), mapY(205));
        ctx.closePath();
        ctx.stroke();

        // 2. Garis Rangka Internal (Internal Spaceframe Structures)
        ctx.strokeStyle = '#ef4444'; // Vibrant red spaceframe truss
        ctx.lineWidth = 1.3;

        // Structure Nose Cone
        drawTruss(30, 185, 180, 185);
        drawTruss(80, 172, 80, 205);
        drawTruss(140, 162, 140, 205);

        // Structure Cockpit (Survival Cell)
        drawTruss(230, 150, 230, 205);
        drawTruss(320, 125, 320, 205);
        drawTruss(320, 135, 230, 155);

        // Steering Wheel
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(mapX(340), mapY(150), 6, 0, Math.PI * 2);
        ctx.stroke();

        // Structure Roll Hoop & Airbox (Punuk)
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.0; // Thicker tubes for critical safety roll hoop
        drawTruss(405, 60, 405, 205);
        drawTruss(435, 60, 435, 100);
        ctx.lineWidth = 1.3;
        drawTruss(405, 85, 435, 85);

        // Structure Mesin & Belakang (Engine Bay Subframe)
        drawTruss(500, 90, 500, 205);
        drawTruss(580, 100, 580, 205);

        // Drive Shaft / Centerline (Dashed)
        ctx.save();
        ctx.strokeStyle = '#f59e0b'; // Gold accent for high-speed shaft line
        ctx.lineWidth = 1.0;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(mapX(405), mapY(130));
        ctx.lineTo(mapX(580), mapY(150));
        ctx.stroke();
        ctx.restore();

        // Diagonal Bracing Truss
        ctx.strokeStyle = '#ef4444';
        drawTruss(435, 100, 500, 160);
        drawTruss(500, 120, 580, 180);

        // 3. Suspensi & Roda (Wishbones & Wheels mapped to the chassis blueprint)
        // Suspension wishbones
        ctx.strokeStyle = '#38bdf8'; // Electric blue wishbones
        ctx.lineWidth = 1.5;
        const drawWishbone = (x1, y1, x2, y2) => {
            ctx.beginPath();
            ctx.moveTo(mapX(x1), mapY(y1));
            ctx.lineTo(mapX(x2), mapY(y2));
            ctx.stroke();
        };
        // Front suspension wishbones connecting mapped wheel center (160, 185) to nose frames (140)
        drawWishbone(160, 185, 140, 175);
        drawWishbone(160, 185, 140, 195);
        // Rear suspension wishbones connecting mapped wheel center (580, 185) to engine subframe (500)
        drawWishbone(580, 185, 500, 175);
        drawWishbone(580, 185, 500, 195);

        // Mapped F1 wheels
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        [[160, 185], [580, 185]].forEach(([wx, wy]) => {
            ctx.beginPath();
            ctx.arc(mapX(wx), mapY(wy), 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });
    }

    // 4. MONOCOQUE HYPERCAR
    static drawHypercarMonocoque(ctx) {
        const c = this.colors;
        // Outer body shell — low, wide, aggressive
        ctx.fillStyle = c.carBody;
        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-150, 30);
        ctx.lineTo(150, 30);
        ctx.bezierCurveTo(180, 30, 200, 0, 180, -20);
        ctx.bezierCurveTo(100, -60, -100, -60, -180, -10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Carbon tub highlight (gold outline)
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-80, 28); ctx.lineTo(-80, -30);
        ctx.lineTo(-20, -52); ctx.lineTo(40, -52);
        ctx.lineTo(90, -30); ctx.lineTo(90, 28);
        ctx.closePath();
        ctx.stroke();

        // Aero side pod / venturi tunnel
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-100, 28); ctx.quadraticCurveTo(0, 28, 50, -10);
        ctx.quadraticCurveTo(100, -40, 160, -10);
        ctx.stroke();

        // Cockpit canopy
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-35, -22); ctx.quadraticCurveTo(0, -52, 35, -22);
        ctx.stroke();

        // Subframe mount points
        ctx.lineWidth = 1.5;
        [[-80, 28], [90, 28], [-80, -30], [90, -30]].forEach(([mx, my]) => {
            ctx.fillStyle = '#0a1122'; ctx.strokeStyle = '#fbbf24';
            ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.arc(mx, my, 1.5, 0, Math.PI * 2); ctx.fill();
        });
    }

    static drawAeroParts(ctx, config) {
        ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
        
        const hasSplitter = config.frontAero === 'splitter' || config.frontAero === 'canards';
        
        if (hasSplitter) {
            // Front Splitter (Solid flat plate)
            ctx.beginPath(); ctx.moveTo(-180, 40); ctx.lineTo(-210, 45); ctx.lineTo(-180, 45); ctx.fill();
            
            if (config.frontAero === 'canards') {
                // Aggressive Canards (Dual Winglets)
                ctx.fillStyle = '#f59e0b';
                
                // Upper Canard
                ctx.beginPath();
                ctx.moveTo(-180, 15);
                ctx.quadraticCurveTo(-195, 12, -200, 5); 
                ctx.lineTo(-180, 10);
                ctx.fill();

                // Lower Canard
                ctx.beginPath();
                ctx.moveTo(-180, 25);
                ctx.quadraticCurveTo(-198, 22, -205, 15);
                ctx.lineTo(-180, 20);
                ctx.fill();
            }
        }
        
        if (config.rearAero === 'ducktail') {
            ctx.beginPath(); ctx.moveTo(210, -20); ctx.quadraticCurveTo(225, -35, 230, -25); ctx.lineTo(215, -15); ctx.fill();
        } else if (config.rearAero === 'gt-wing') {
            ctx.beginPath(); ctx.moveTo(190, -20); ctx.lineTo(195, -45); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(205, -20); ctx.lineTo(210, -45); ctx.stroke();
            ctx.beginPath(); ctx.rect(175, -50, 50, 5); ctx.fill();
            ctx.beginPath(); ctx.moveTo(220, -55); ctx.lineTo(225, -40); ctx.stroke();
        } else if (config.rearAero === 'active') {
            const activeCycle = Math.sin(this.phase * 0.03) * 0.5 + 0.5; 
            const wingLift = activeCycle * 18; 
            const wingAngle = activeCycle * (-Math.PI / 3); 
            ctx.save();
            ctx.translate(200, -20 - wingLift); 
            ctx.beginPath(); ctx.moveTo(-8, wingLift); ctx.lineTo(-4, 0); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(8, wingLift); ctx.lineTo(4, 0); ctx.stroke();
            ctx.rotate(wingAngle);
            ctx.beginPath(); 
            if (ctx.roundRect) ctx.roundRect(-25, -2.5, 50, 5, 2);
            else ctx.rect(-25, -2.5, 50, 5);
            ctx.fill();
            ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(25, 8); ctx.stroke();
            ctx.restore();
        }
        
        if (config.underAero === 'flat' || config.underAero === 'diffuser') {
            ctx.strokeStyle = '#f59e0b';
            ctx.beginPath(); ctx.moveTo(-90, 43); ctx.lineTo(80, 43); ctx.stroke(); 
            if (config.underAero === 'diffuser') {
                ctx.beginPath(); ctx.moveTo(160, 43); ctx.lineTo(215, 30); ctx.stroke(); 
                ctx.beginPath(); ctx.moveTo(180, 43); ctx.lineTo(210, 35); ctx.stroke();
            }
        } else if (config.underAero === 'vacuum') {
            const fanX = 185; const fanY = 5;
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(60, 43); ctx.bezierCurveTo(110, 43, 140, 30, 155, 10); 
            ctx.bezierCurveTo(165, -5, 175, fanY, fanX, fanY); ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(fanX, fanY, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(fanX, fanY, 12, 0, Math.PI * 2); ctx.fill();
            ctx.save(); ctx.translate(fanX, fanY); ctx.rotate(this.phase * 8); 
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
            for(let i=0; i<6; i++) { ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0, -11); ctx.stroke(); ctx.rotate(Math.PI / 3); }
            ctx.restore();
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(-90, 45); ctx.lineTo(150, 45); ctx.stroke();
        }
    }

    static drawWindTunnel(ctx, config) {
        const c = this.colors;
        ctx.strokeStyle = c.wind; 
        ctx.lineWidth = 1.5; 
        ctx.lineCap = 'round';
        ctx.setLineDash([40, 30]); 
        ctx.lineDashOffset = -this.phase;
        
        ctx.beginPath(); 
        ctx.moveTo(-300, -25); ctx.lineTo(-200, -25); 
        ctx.bezierCurveTo(-150, -25, -120, -35, -80, -40); 
        ctx.bezierCurveTo(-30, -50, 0, -90, 50, -90); 
        ctx.bezierCurveTo(100, -90, 150, -60, 190, -35); 
        
        if (config.rearAero === 'active') {
            const activeCycle = Math.sin(this.phase * 0.03) * 0.5 + 0.5;
            const deflectY = activeCycle * -120; 
            ctx.bezierCurveTo(210, -35, 230, -30 + deflectY, 350, -30 + deflectY);
            ctx.stroke();
            if (activeCycle > 0.6) {
                ctx.beginPath();
                ctx.moveTo(190, -45 - (activeCycle * 20));
                ctx.bezierCurveTo(220, -100, 240, 10, 350, -10);
                ctx.strokeStyle = `rgba(147, 197, 253, ${(activeCycle - 0.6) * 2})`; 
                ctx.stroke();
                ctx.strokeStyle = c.wind; 
            }
        } else if (config.rearAero === 'gt-wing') {
            ctx.bezierCurveTo(210, -35, 240, -50, 350, -50); 
            ctx.stroke();
        } else if (config.rearAero === 'ducktail') {
            ctx.bezierCurveTo(210, -35, 230, -40, 350, -35); 
            ctx.stroke();
        } else {
            ctx.bezierCurveTo(210, -35, 230, -30, 350, -30); 
            ctx.stroke();
        }
        
        ctx.beginPath(); 
        ctx.moveTo(-300, 45);
        
        if (config.underAero === 'diffuser') {
            ctx.lineTo(160, 45); 
            ctx.bezierCurveTo(180, 45, 200, 30, 250, 20); 
            ctx.lineTo(350, 10); 
            ctx.stroke();
        } else if (config.underAero === 'vacuum') {
            const fanX = 185; const fanY = 5;
            ctx.lineTo(60, 45); ctx.bezierCurveTo(110, 45, 140, 32, 155, 12); 
            ctx.bezierCurveTo(165, -3, 175, fanY, fanX, fanY); ctx.stroke();
            ctx.beginPath(); ctx.shadowBlur = 15; ctx.shadowColor = '#60a5fa'; ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 3;
            ctx.moveTo(fanX, fanY); ctx.lineTo(350, fanY); ctx.stroke();
            ctx.shadowBlur = 0; ctx.lineWidth = 1.5; ctx.strokeStyle = c.wind;
        } else if (config.underAero === 'flat') {
            ctx.lineTo(350, 45); 
            ctx.stroke();
        } else {
            ctx.lineTo(-90, 45); 
            for (let x = -90; x <= 350; x += 15) {
                let turbulence = (x > 160) ? 18 : 6; 
                let wobbleY = 45 + Math.sin(this.phase * 0.3 + (x * 0.1)) * turbulence;
                let wobbleX = x + Math.cos(this.phase * 0.2 + (x * 0.1)) * (turbulence/2);
                ctx.lineTo(wobbleX, wobbleY);
            }
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(160, 45);
            for (let x = 160; x <= 350; x += 20) {
                let wobbleY = 35 + Math.cos(this.phase * 0.4 + (x * 0.05)) * 25;
                ctx.lineTo(x, wobbleY);
            }
            ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)'; 
            ctx.stroke();
            ctx.strokeStyle = c.wind; 
        }
        ctx.setLineDash([]); 
    }

    static drawAeroArrows(ctx, config) {
        const drawArrow = (x, y, dirX, dirY, color, label) => {
            ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dirX, y + dirY); ctx.stroke();
            const headlen = 8; const angle = Math.atan2(dirY, dirX); ctx.beginPath(); ctx.moveTo(x + dirX, y + dirY);
            ctx.lineTo(x + dirX - headlen * Math.cos(angle - Math.PI / 6), y + dirY - headlen * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(x + dirX - headlen * Math.cos(angle + Math.PI / 6), y + dirY - headlen * Math.sin(angle + Math.PI / 6)); ctx.fill();
            ctx.font = 'bold 9px Inter'; ctx.fillText(label, x + dirX + 5, y + dirY + (dirY > 0 ? 10 : -5));
        };
        drawArrow(-230, -10, 30, 0, this.colors.drag, "DRAG");
        let dfFront = config.frontAero === 'none' ? 15 : 45;
        drawArrow(-150, -60, 0, dfFront, this.colors.downforce, "FRONT DF");
        let dfRear = 10;
        if (config.rearAero === 'ducktail') dfRear = 30;
        if (config.rearAero === 'gt-wing' || config.rearAero === 'active') dfRear = 60;
        drawArrow(200, -90, 0, dfRear, this.colors.downforce, "REAR DF");
        if (config.underAero === 'vacuum') drawArrow(90, 5, 0, 30, this.colors.downforce, "SUCTION DF");
    }

    static updateMaterialPreview(material) {
        const imgEl = document.getElementById('material-img-sample');
        const labelEl = document.getElementById('material-name-label');
        const descEl = document.getElementById('material-desc-label');
        if (!imgEl || !labelEl || !descEl) return;
        const info = {
            'steel': { name: 'STEEL', img: './assets/metal.jpg', desc: 'Industrial grade structural steel' },
            'aluminum': { name: 'ALUMINUM', img: './assets/aluminium.jpg', desc: 'Lightweight aerospace aluminum' },
            'fiberglass': { name: 'FIBERGLASS', img: './assets/fiberglass.jpg', desc: 'Composite reinforced plastic' },
            'carbon': { name: 'CARBON FIBER', img: './assets/carbonfiber.jpg', desc: 'Ultra-light high-tensile weave' }
        };
        const data = info[material] || info.steel;
        imgEl.style.backgroundImage = `url('${data.img}')`;
        labelEl.textContent = data.name;
        descEl.textContent = data.desc;
    }

    static destroy() {
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    }
}

window.ExteriorVisualizer = ExteriorVisualizer;
