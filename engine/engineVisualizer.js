/**
 * EngineVisualizer - The Blueprint Drawing Layer.
 * Handles all visual logic and engine architecture schematics.
 */
class EngineVisualizer {
    static init() {
        try {
            this.canvasManager = new EngineCanvas('engine-visualizer-canvas');
            this.animation = new EngineAnimation((phase, vibration) => this.render(phase, vibration));
            
            this.colors = {
                bg: '#0a1122',
                grid: 'rgba(59, 130, 246, 0.15)',
                outline: '#3b82f6',
                moving: '#93c5fd',
                accent: '#ef4444',
                movingFaint: 'rgba(147, 197, 253, 0.1)'
            };

            this.currentView = 'front';
            this.pathCache = new Map();
            this.animation.start();
        } catch (err) {
            console.error("EngineVisualizer.init failed:", err);
        }
    }

    static updateRPM(rpm) {
        if (!window.AppState) window.AppState = {};
        window.AppState.rpm = rpm;
    }

    static clearCache() {
        if (this.pathCache) this.pathCache.clear();
    }

    static getCachedPath(key, generatorFunc) {
        if (!this.pathCache.has(key)) {
            this.pathCache.set(key, generatorFunc());
        }
        return this.pathCache.get(key);
    }

    static setView(view) {
        this.currentView = view === 'top' ? 'top' : 'front';
    }

    // --- NORMALIZER FUNGSI (Penyelamat UI) ---
    static getNormalizedEngine(engineConfig) {
        const rawType = String(engineConfig.type || '').toLowerCase();
        let type = 'v'; // Default
        
        if (rawType.includes('inline') || rawType === 'i') type = 'inline';
        else if (rawType.includes('vr')) type = 'vr';
        else if (rawType.includes('boxer') || rawType.includes('flat')) type = 'boxer';
        else if (rawType.includes('wankel') || rawType.includes('rotary')) type = 'wankel';
        else if (rawType.includes('radial')) type = 'radial';
        else if (rawType.includes('w')) type = 'w';
        else if (rawType.includes('v')) type = 'v';

        return { type, cylinders: parseInt(engineConfig.cylinders) || 4 };
    }

    static render(phase = 0, vibration = 0) {
        const { canvasManager } = this;
        if (!canvasManager || !canvasManager.ctx) return;
        
        const ctx = canvasManager.ctx;
        const canvas = canvasManager.canvas;
        
        // Ambil config dari AppState dan bersihkan formatnya
        const rawConfig = window.AppState?.config?.engine || {};
        const engine = this.getNormalizedEngine(rawConfig);

        canvasManager.clear(this.colors.bg);
        canvasManager.drawGrid(this.colors.grid);

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        // --- DYNAMIC AUTO-SCALE LOGIC ---
        let totalWidth = 400;
        let totalHeight = 400;

        if (this.currentView === 'top') {
            const { type, cylinders } = engine;
            const isDualBank = ['v', 'boxer', 'flat'].includes(type);
            const isVR = type === 'vr';
            const isW = type === 'w';
            const spacing = 75;
            const vrSpacing = 55;
            const staggerOffset = (isDualBank || isW) ? 30 : 0;
            const bankCount = (isDualBank || isW) ? cylinders / 2 : cylinders;

            // Calculate Approximate Engine Size
            if (type === 'radial') {
                const rowCount = cylinders > 9 ? 2 : 1;
                totalWidth = (rowCount * 65) + 120;
                totalHeight = 180;
            } else if (type === 'wankel') {
                totalWidth = (cylinders * 80) + 60;
                totalHeight = 120;
            } else {
                totalWidth = (isVR || isW) ? (bankCount * vrSpacing) + staggerOffset + 120 : (bankCount * spacing) + (staggerOffset) + 120;
                totalHeight = isDualBank ? 220 : 150;
                if (isW) totalHeight = 250;
            }
        } else {
            // Front View Scale (Static usually fine, but let's be safe)
            totalWidth = 450;
            totalHeight = 450;
        }

        // Fit to Canvas with Padding (0.85 = 85% of canvas size)
        const margin = 0.85;
        const scaleX = (w * margin) / totalWidth;
        const scaleY = (h * margin) / totalHeight;
        const autoScale = Math.min(scaleX, scaleY, 1.0); // Clamp max scale to 1.0

        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(autoScale, autoScale);

        if (vibration > 0) {
            ctx.translate((Math.random() - 0.5) * vibration, (Math.random() - 0.5) * vibration);
        }

        if (this.currentView === 'top') {
            this.drawTopView(ctx, engine);
        } else {
            this.drawEngineArchitecture(ctx, engine, phase);
            this.drawPeripherals(ctx, rawConfig, phase);
        }

        ctx.restore();
    }

    // ==========================================
    // FLOWCHART / P&ID HUD LOGIC
    // ==========================================
    static drawPeripherals(ctx, engineData, phase) {
        const c = this.colors;
        
        // Normalisasi data dari engineData (AppState.config.engine)
        const internals = { 
            cam: engineData.camshaft || 'DOHC', 
            valves: engineData.valves || 4 
        };
        const airFuel = { 
            aspiration: engineData.aspiration || 'N/A', 
            fuel: engineData.fuelSystem || 'EFI' 
        };
        const exhaust = { 
            header: engineData.exhaustHeader || 'Cast',
            layout: engineData.exhaustLayout || 'Single'
        };

        const nodes = [];

        // 1. Fuel System (Kiri Atas)
        nodes.push({ id: 'fuel', x: -200, y: -160, title: airFuel.fuel, type: 'fuel' });
        
        // 2. Valvetrain (Kanan Atas)
        nodes.push({ id: 'valvetrain', x: 200, y: -160, title: internals.cam, type: 'valvetrain' });
        
        // 3. Exhaust System (Bawah)
        nodes.push({ id: 'exhaust', x: 0, y: 180, title: exhaust.layout, type: 'exhaust' });

        // 4. Aspiration System (Dinamis)
        const asp = (airFuel.aspiration || '').toLowerCase();
        if (asp.includes('sc') || asp.includes('supercharger')) {
            nodes.push({ id: 'aspiration', x: 0, y: -200, title: airFuel.aspiration, type: 'supercharger' });
        } else if (asp.includes('quad')) {
            // QUAD TURBO: 2 di Kiri, 2 di Kanan
            nodes.push({ id: 'turbo_l1', x: -260, y: -45, title: 'Turbo L1', type: 'turbo' });
            nodes.push({ id: 'turbo_l2', x: -260, y: 45, title: 'Turbo L2', type: 'turbo' });
            nodes.push({ id: 'turbo_r1', x: 260, y: -45, title: 'Turbo R1', type: 'turbo' });
            nodes.push({ id: 'turbo_r2', x: 260, y: 45, title: 'Turbo R2', type: 'turbo' });
        } else if (asp.includes('twin')) {
            nodes.push({ id: 'turbo_l', x: -260, y: 0, title: 'Twin Turbo (L)', type: 'turbo' });
            nodes.push({ id: 'turbo_r', x: 260, y: 0, title: 'Twin Turbo (R)', type: 'turbo' });
        } else if (asp.includes('turbo')) {
            nodes.push({ id: 'turbo_r', x: 260, y: 0, title: airFuel.aspiration, type: 'turbo' });
        } else {
            nodes.push({ id: 'aspiration', x: 0, y: -200, title: 'Nat. Aspirated', type: 'na' });
        }

        // --- MENGGAMBAR PIPA ALIRAN (PIPING) ---
        nodes.forEach(node => {
            ctx.save();
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 8]);
            
            if (node.id === 'exhaust') {
                ctx.lineDashOffset = phase * 25; 
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)'; 
            } else {
                ctx.lineDashOffset = -phase * 25; 
                ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)'; 
            }
            
            ctx.beginPath();
            ctx.moveTo(0, 0); 
            if (node.x === 0) {
                ctx.lineTo(node.x, node.y);
            } else if (node.y === 0) {
                ctx.lineTo(node.x, node.y);
            } else {
                ctx.bezierCurveTo(0, node.y * 0.5, node.x * 0.5, node.y, node.x, node.y);
            }
            ctx.stroke();
            ctx.restore();
        });

        // --- MENGGAMBAR KOTAK DIAGRAM (NODES) ---
        nodes.forEach(node => {
            ctx.save();
            ctx.translate(node.x, node.y);

            // Selalu gambar kotak untuk semua node
            ctx.fillStyle = 'rgba(10, 17, 34, 0.9)';
            ctx.strokeStyle = c.outline;
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            this.roundRect(ctx, -45, -30, 90, 60, 6, true);
            
            // Render Icon
            ctx.save();
            ctx.translate(0, -8); // Geser icon ke atas sedikit agar pas
            if (node.type === 'valvetrain') {
                ctx.save();
                this.drawValvetrainHUD(ctx, internals.cam.toLowerCase(), engineData.valves || 4, phase);
                ctx.restore();
            }
            else if (node.type === 'turbo') this.drawIconAspiration(ctx, 'Turbo', phase);
            else if (node.type === 'supercharger') this.drawIconAspiration(ctx, 'SC', phase);
            else if (node.type === 'na') this.drawIconAspiration(ctx, 'NA', phase);
            else if (node.type === 'fuel') this.drawIconFuel(ctx, airFuel.fuel, phase);
            else if (node.type === 'exhaust') this.drawIconExhaust(ctx, phase);
            ctx.restore();

            // Label Teks
            ctx.fillStyle = c.moving;
            ctx.font = 'bold 9px Inter, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(node.title.toUpperCase(), 0, 22);

            ctx.restore();
        });
    }

    // --- HUD ICONS ---
    static drawIconAspiration(ctx, type, phase) {
        ctx.save();
        if (type === 'N/A' || type === 'NA') {
            ctx.strokeStyle = this.colors.moving;
            ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(15, 10); ctx.lineTo(-15, 10); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(-5, -20); ctx.moveTo(5, -10); ctx.lineTo(5, -20); ctx.stroke();
            
        } else if (type.toLowerCase().includes('turbo')) {
            ctx.strokeStyle = this.colors.moving;
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const housing = new Path2D();
            housing.moveTo(0, -16);
            housing.lineTo(14, -16);
            housing.lineTo(14, -19);
            housing.lineTo(20, -19);
            housing.lineTo(20, -5);
            housing.lineTo(14, -5);
            housing.lineTo(14, -8);
            housing.lineTo(5, -8);
            housing.quadraticCurveTo(12, 0, 10, 9);
            housing.arc(0, 0, 16, Math.PI * 0.25, Math.PI * 1.5, false);
            housing.closePath();

            ctx.fillStyle = 'rgba(10, 17, 34, 0.95)'; 
            ctx.fill(housing);
            ctx.stroke(housing);

            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();

            ctx.fillStyle = this.colors.moving;
            ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();

            ctx.save();
            ctx.rotate(phase * 4);
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < 12; i++) {
                ctx.moveTo(2.5, 0);
                ctx.quadraticCurveTo(5, 4, 9, 0); 
                ctx.rotate((Math.PI * 2) / 12);
            }
            ctx.stroke();
            ctx.restore();

        } else if (type.toLowerCase().includes('electric')) {
            // ==========================================
            // NEW ELECTRIC SUPERCHARGER (E-TURBO / E-SC)
            // ==========================================
            ctx.strokeStyle = this.colors.moving;
            ctx.lineWidth = 2;
            
            // 1. Motor Housing (Bodi Silinder Elektrik)
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.beginPath();
            this.roundRect(ctx, -12, -10, 24, 20, 2, true);
            
            // Kabel/Konektor Listrik
            ctx.strokeStyle = this.colors.accent;
            ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-6, -18); ctx.moveTo(6, -10); ctx.lineTo(6, -18); ctx.stroke();
            
            // 2. Cooling Fins (Sirip Pendingin Motor)
            ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)';
            ctx.lineWidth = 1;
            for(let y=-6; y<=6; y+=4) {
                ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(10, y); ctx.stroke();
            }

            // 3. Mini Turbine (Kipas depan)
            ctx.save();
            ctx.rotate(phase * 8); // Putaran sangat cepat karena elektrik
            ctx.strokeStyle = this.colors.moving;
            ctx.lineWidth = 1.5;
            for(let i=0; i<4; i++) {
                ctx.rotate(Math.PI/2);
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
            }
            ctx.restore();

        } else if (type.toLowerCase().includes('sc') || type.toLowerCase().includes('supercharger') || type.toLowerCase().includes('twin')) {
            // ==========================================
            // TWIN-SCREW / ROOTS (BUG-CATCHER STYLE)
            // ==========================================
            ctx.strokeStyle = this.colors.moving;
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // 1. Bugcatcher Scoop
            ctx.fillStyle = 'rgba(10, 17, 34, 0.95)';
            ctx.beginPath();
            this.roundRect(ctx, -18, -20, 36, 12, 3, true); 
            
            // 3 Intake Holes
            ctx.fillStyle = this.colors.bg;
            [-10, 0, 10].forEach(cx => {
                ctx.beginPath(); ctx.arc(cx, -14, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx - 3, -15); ctx.lineTo(cx + 3, -13); ctx.stroke();
            });

            // 2. Main Blower Case
            ctx.fillStyle = 'rgba(10, 17, 34, 0.95)';
            ctx.beginPath();
            this.roundRect(ctx, -14, -8, 28, 18, 2, true);
            ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-8, 10); ctx.moveTo(8, -8); ctx.lineTo(8, 10); ctx.stroke();

            // 3. Front Gear
            ctx.save();
            ctx.translate(0, 2); ctx.rotate(phase * 2);
            ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'; ctx.fill(); ctx.stroke();
            ctx.beginPath();
            for (let i = 0; i < 16; i++) {
                const angle = (i / 16) * Math.PI * 2;
                ctx.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8);
                ctx.lineTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
            }
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }


    static drawIconFuel(ctx, type, phase) {
        ctx.save();
        ctx.scale(0.85, 0.85); 
        ctx.translate(5, 0);   

        const isDirect = (type || '').toLowerCase().includes('direct') || (type || '').toLowerCase().includes('gdi');

        // 1. Combustion Chamber & Intake Port
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(12, 20); ctx.lineTo(12, 0); ctx.lineTo(0, -8); ctx.lineTo(-8, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(-18, -10); ctx.lineTo(-25, -10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-25, 0); ctx.lineTo(-15, 0); ctx.lineTo(-12, 5); ctx.lineTo(-12, 20);
        ctx.stroke();

        // 2. Moving Valve
        const valveLift = Math.max(0, Math.sin(phase)) * 4; 
        ctx.strokeStyle = this.colors.moving;
        ctx.lineWidth = 1.5;

        ctx.save();
        ctx.translate(-4 + valveLift * 0.7, -4 + valveLift * 0.7);
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = this.colors.bg;
        ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(2, -4); ctx.lineTo(0, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // 3. Injector & Spray
        ctx.strokeStyle = this.colors.accent;
        const isSpraying = Math.sin(phase + 0.5) > 0;

        if (isDirect) {
            // DIRECT INJECTION (GDI)
            ctx.beginPath(); ctx.rect(-2, -18, 4, 10); ctx.stroke();
            ctx.fillStyle = this.colors.accent;
            ctx.beginPath(); ctx.arc(0, -8, 1.5, 0, Math.PI*2); ctx.fill();

            if (isSpraying) {
                ctx.fillStyle = 'rgba(52, 211, 153, 0.7)'; 
                ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-10, 10); ctx.lineTo(10, 10); ctx.closePath(); ctx.fill();
            }
        } else {
            // PORT INJECTION (PFI)
            ctx.save();
            ctx.translate(-18, -12);
            ctx.rotate(Math.PI / 4);
            ctx.beginPath(); ctx.rect(-2, -8, 4, 8); ctx.stroke();
            ctx.fillStyle = this.colors.accent;
            ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, Math.PI*2); ctx.fill();
            ctx.restore();

            if (isSpraying) {
                ctx.fillStyle = 'rgba(52, 211, 153, 0.7)'; 
                ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-2, 0); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
            }
        }
        ctx.restore();
    }

    static drawIconExhaust(ctx, phase) {
        ctx.save();
        const c = this.colors;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = c.outline;
        ctx.fillStyle = c.bg; 
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // 1. Ambil opsi langsung dari konfigurasi
        const engineConfig = window.AppState?.config?.engine || {};
        const header = (engineConfig.exhaustHeader || 'cast').toLowerCase();
        const layout = (engineConfig.exhaustLayout || 'single').toLowerCase();
        const cat = (engineConfig.exhaustCat || 'oem').toLowerCase();

        // 2. Tentukan status komponen
        const isTubular = header.includes('tube') || header.includes('tubular');
        const isDual = layout.includes('dual'); 
        const hasCat = cat !== 'catless';

        ctx.translate(15, 0); 

        // Jalur knalpot (1 jalur vs 2 jalur)
        const pipes = isDual ? [-5, 5] : [0]; 

        // 3. GAMBAR PIPA LURUS UTAMA
        pipes.forEach(y => {
            ctx.beginPath();
            ctx.moveTo(12, y);  
            ctx.lineTo(-35, y); 
            ctx.stroke();
        });

        // 4. GAMBAR TABUNG MUFFLER
        pipes.forEach(y => {
            ctx.beginPath();
            this.roundRect(ctx, -28, y - 4, 18, 8, 1.5, true); 
            ctx.beginPath(); 
            ctx.moveTo(-22, y - 4); ctx.lineTo(-22, y + 4); 
            ctx.moveTo(-16, y - 4); ctx.lineTo(-16, y + 4); 
            ctx.stroke();
        });

        // 5. GAMBAR CATALYTIC / RESONATOR
        if (hasCat) {
            pipes.forEach(y => {
                ctx.beginPath();
                this.roundRect(ctx, -2, y - 3.5, 12, 7, 1, true);
                
                ctx.fillStyle = c.outline;
                for(let x = 1; x <= 8; x += 3) {
                    for(let dy = -1.5; dy <= 1.5; dy += 2) {
                        ctx.beginPath(); ctx.arc(x - 2, y + dy, 0.4, 0, Math.PI*2); ctx.fill();
                    }
                }
                ctx.fillStyle = c.bg; 
            });
        }

        // 6. GAMBAR MANIFOLD MESIN
        ctx.beginPath();
        const flangeTop = isDual ? -14 : -10;
        const flangeBot = isDual ? 14 : 10;
        
        ctx.moveTo(25, flangeTop); ctx.lineTo(25, flangeBot); 
        
        if (isTubular) {
            if (isDual) {
                // Bank Atas
                ctx.moveTo(12, -6);   ctx.bezierCurveTo(18, -6, 20, -12, 25, -12);
                ctx.moveTo(12, -4);   ctx.bezierCurveTo(18, -4, 20, -6, 25, -6);
                // Bank Bawah
                ctx.moveTo(12, 4);    ctx.bezierCurveTo(18, 4, 20, 6, 25, 6);
                ctx.moveTo(12, 6);    ctx.bezierCurveTo(18, 6, 20, 12, 25, 12);
            } else {
                ctx.moveTo(12, -3);   ctx.bezierCurveTo(18, -3, 20, -8, 25, -8);
                ctx.moveTo(12, -1);   ctx.bezierCurveTo(18, -1, 20, -3, 25, -3);
                ctx.moveTo(12, 1);    ctx.bezierCurveTo(18, 1, 20, 3, 25, 3);
                ctx.moveTo(12, 3);    ctx.bezierCurveTo(18, 3, 20, 8, 25, 8);
            }
        } else {
            ctx.moveTo(12, pipes[0] - 3); ctx.lineTo(25, flangeTop);
            ctx.moveTo(12, pipes[pipes.length-1] + 3); ctx.lineTo(25, flangeBot);
            ctx.lineTo(25, flangeTop);
        }
        ctx.fill(); ctx.stroke();

        // 7. ANIMASI GAS BUANG
        const isExhausting = Math.cos(phase) > 0;
        if (isExhausting) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.9)'; 
            const off = (phase * 30) % 60; 
            const px = 25 - off; 
            
            if (px > -35) {
                pipes.forEach(y => {
                    ctx.beginPath(); ctx.arc(px, y, 1.5, 0, Math.PI*2); ctx.fill();
                });
            }
        }

        ctx.restore();
    }


    // --- VALVETRAIN DRAWING LOGIC ---
    static drawValvetrainHUD(ctx, type, count, phase) {
        const camPhase = phase / 2;
        
        // 1. Draw Camshafts (On the left)
        ctx.save();
        ctx.translate(-20, 0);
        if (type === 'dohc') {
            ctx.save(); ctx.translate(-12, 0); ctx.scale(0.8, 0.8); this.drawCamLobe(ctx, camPhase); ctx.restore();
            ctx.save(); ctx.translate(12, 0); ctx.scale(0.8, 0.8); this.drawCamLobe(ctx, camPhase + Math.PI); ctx.restore();
        } else if (type === 'sohc') {
            ctx.scale(1.2, 1.2);
            this.drawCamLobe(ctx, camPhase);
        } else { // OHV
            ctx.save();
            ctx.translate(0, 10);
            this.drawCamLobe(ctx, camPhase);
            ctx.strokeStyle = this.colors.moving;
            ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -20); ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        // 2. Draw Valves (Static, Lined up horizontally on the right)
        ctx.save();
        ctx.translate(15, 8); // Geser ke kanan noken
        const spacing = 12;
        const startX = 0;
        
        for (let i = 0; i < count; i++) {
            const isIntake = i < Math.ceil(count / 2);
            ctx.save();
            ctx.translate(startX + (i * spacing), 0);
            ctx.scale(0.25, 0.25);
            this.drawValveAssembly(ctx, 0, isIntake, 1.0);
            ctx.restore();
        }
        ctx.restore();
    }

    static drawValvetrain(ctx, x, y, type, count, phase) {
        ctx.save();
        ctx.translate(x, y);
        
        const valveCount = parseInt(count) || 4;
        
        if (type === 'dohc') this.drawDOHC(ctx, valveCount, phase);
        else if (type === 'sohc') this.drawSOHC(ctx, valveCount, phase);
        else this.drawOHV(ctx, valveCount, phase);
        
        ctx.restore();
    }

    static drawValveAssembly(ctx, openAmount, isIntake = true, scale = 1.0) {
        const lift = openAmount * 8;
        const color = isIntake ? '#34d399' : '#f87171';
        
        ctx.save();
        ctx.scale(scale, scale);
        ctx.translate(0, lift);
        
        // Detailed Valve Body
        ctx.strokeStyle = color;
        ctx.fillStyle = 'rgba(147, 197, 253, 0.05)';
        ctx.lineWidth = 1.5;
        
        ctx.beginPath();
        ctx.moveTo(-2, -45); ctx.lineTo(2, -45); 
        ctx.lineTo(2, -5); ctx.quadraticCurveTo(3, -2, 18, 0);
        ctx.lineTo(-18, 0); ctx.quadraticCurveTo(-3, -2, -2, -5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        
        // Spring
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for(let i=0; i<6; i++) {
            const sy = -12 - (i * 5);
            ctx.moveTo(-6, sy); ctx.lineTo(6, sy - 2.5);
        }
        ctx.stroke();
        
        ctx.restore();
    }

    static drawCamLobe(ctx, angle) {
        ctx.save();
        ctx.rotate(angle);
        ctx.strokeStyle = this.colors.outline;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(0, 18, 6, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    static drawDOHC(ctx, count, phase) {
        const camPhase = phase / 2;
        const liftL = (Math.sin(camPhase) + 1) / 2;
        const liftR = (Math.cos(camPhase) + 1) / 2;

        // Distribusi Klep Berdasarkan Jumlah (V-Layout)
        let layout = [];
        if (count <= 2) {
            layout = [{ type: 'intake', x: -16, angle: 20, scale: 1.2 }, { type: 'exhaust', x: 16, angle: -20, scale: 1.0 }];
        } else if (count == 3) {
            layout = [{ type: 'intake', x: -24, angle: 20, scale: 1.1 }, { type: 'intake', x: -8, angle: 20, scale: 1.1 }, { type: 'exhaust', x: 16, angle: -20, scale: 1.0 }];
        } else if (count == 4) {
            layout = [{ type: 'intake', x: -26, angle: 20, scale: 1.1 }, { type: 'intake', x: -10, angle: 20, scale: 1.1 }, { type: 'exhaust', x: 10, angle: -20, scale: 1.0 }, { type: 'exhaust', x: 26, angle: -20, scale: 1.0 }];
        } else { // 5V
            layout = [{ type: 'intake', x: -30, angle: 20, scale: 1.0 }, { type: 'intake', x: -15, angle: 20, scale: 1.0 }, { type: 'intake', x: 0, angle: 20, scale: 1.0 }, { type: 'exhaust', x: 15, angle: -20, scale: 1.0 }, { type: 'exhaust', x: 30, angle: -20, scale: 1.0 }];
        }

        layout.forEach(v => {
            ctx.save();
            ctx.translate(v.x, 0);
            ctx.rotate(v.angle * Math.PI / 180);
            this.drawValveAssembly(ctx, v.type === 'intake' ? liftL : liftR, v.type === 'intake', v.scale);
            ctx.restore();
        });

        // Camshafts
        ctx.save(); ctx.translate(-32, -65); this.drawCamLobe(ctx, camPhase); ctx.restore();
        ctx.save(); ctx.translate(32, -65); this.drawCamLobe(ctx, camPhase + Math.PI); ctx.restore();
        
        ctx.strokeStyle = this.colors.accent;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -60); ctx.stroke();
    }

    static drawSOHC(ctx, count, phase) {
        const camPhase = phase / 2;
        const liftL = (Math.sin(camPhase) + 1) / 2;
        const liftR = (Math.cos(camPhase) + 1) / 2;

        const intakeCount = Math.ceil(count / 2);
        const exhaustCount = count - intakeCount;

        for(let i=0; i<intakeCount; i++) {
            const x = -14 - (i*10);
            ctx.save(); ctx.translate(x, 0); ctx.rotate(25 * Math.PI / 180); this.drawValveAssembly(ctx, liftL, true, 1.1); ctx.restore();
        }
        for(let i=0; i<exhaustCount; i++) {
            const x = 14 + (i*10);
            ctx.save(); ctx.translate(x, 0); ctx.rotate(-25 * Math.PI / 180); this.drawValveAssembly(ctx, liftR, false, 1.0); ctx.restore();
        }

        ctx.save(); ctx.translate(0, -75); this.drawCamLobe(ctx, camPhase); ctx.restore();
        ctx.strokeStyle = this.colors.moving;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-35, -55); ctx.lineTo(0, -75); ctx.lineTo(35, -55); ctx.stroke();
    }

    static drawOHV(ctx, count, phase) {
        const camPhase = phase / 2;
        const lift = (Math.sin(camPhase) + 1) / 2;

        // OHV biasanya 2 klep, tapi kita buat support multiple
        const spacing = 15;
        const startX = -((count-1) * spacing) / 2;

        for(let i=0; i<count; i++) {
            const isIntake = i < Math.ceil(count / 2);
            ctx.save(); ctx.translate(startX + (i * spacing), 15); this.drawValveAssembly(ctx, lift, isIntake, isIntake ? 1.2 : 1.0); ctx.restore();
        }
        
        ctx.strokeStyle = this.colors.moving;
        ctx.setLineDash([4, 2]);
        ctx.beginPath(); ctx.moveTo(25, 0); ctx.lineTo(25, -75 - (lift * 8)); ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath(); ctx.moveTo(startX, -45 - (lift * 8)); ctx.lineTo(10, -60); ctx.lineTo(25, -75 - (lift * 8)); ctx.stroke();
        ctx.fillStyle = this.colors.accent;
        ctx.beginPath(); ctx.arc(10, -60, 3, 0, Math.PI * 2); ctx.fill();
    }




    // ==========================================
    // DRAWING LOGIC (Semua pakai 'engine.type' yang sudah dinormalisasi)
    // ==========================================
    // ==========================================
    // TOP VIEW LOGIC
    // ==========================================
    static drawTopView(ctx, engine) {
        ctx.save();
        ctx.rotate(-Math.PI / 2); // Rotate 90° for vertical layout
        const { type, cylinders } = engine;
        
        // Pengecualian khusus Radial Engine
        if (type === 'radial') {
            this.drawRadialTop(ctx, cylinders);
            ctx.restore();
            return;
        }

        const isDualBank = ['v', 'boxer', 'flat'].includes(type);
        const isVR = type === 'vr';
        const isW = type === 'w';
        const spacing = 75;

        const bankCount = (isDualBank || isW) ? cylinders / 2 : cylinders;
        const staggerOffset = (isDualBank || isW) ? 30 : 0;
        const vrSpacing = 55;
        const totalBlockWidth = (isVR || isW) ? (bankCount * vrSpacing) + staggerOffset + 60 : (bankCount * spacing) + (staggerOffset) + 60;
        const startX = -(totalBlockWidth / 2);

        if (isW) {
            ctx.strokeStyle = this.colors.outline;
            ctx.lineWidth = 1;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(startX + 15, -45); ctx.lineTo(startX + totalBlockWidth - 15, -45);
            ctx.lineTo(startX + totalBlockWidth + 10, 85); ctx.lineTo(startX - 10, 85); ctx.closePath();
            ctx.fill(); ctx.stroke(); ctx.setLineDash([]);

            this.drawVRBank(ctx, startX, -70, bankCount, vrSpacing);
            this.drawVRBank(ctx, startX + staggerOffset, 70, bankCount, vrSpacing);
        } else if (isVR) {
            this.drawVRBank(ctx, startX, 0, cylinders, vrSpacing);
        } else if (isDualBank) {
            this.drawIndependentBank(ctx, startX, -60, bankCount, spacing);
            this.drawIndependentBank(ctx, startX + staggerOffset, 60, bankCount, spacing);
        } else if (type === 'wankel') {
            this.drawWankelTop(ctx, cylinders);
        } else {
            this.drawIndependentBank(ctx, startX, 0, cylinders, spacing);
        }
        ctx.restore();
    }

    // Fungsi khusus untuk menggambar Radial Engine dari Atas
    static drawRadialTop(ctx, count) {
        const c = this.colors;
        
        // Kita simulasikan ini adalah mesin "Twin Row" jika silindernya banyak (>9)
        const isTwinRow = count > 9;
        const rowCount = isTwinRow ? 2 : 1;
        const spacing = 65;
        const totalLength = (rowCount * spacing) + 120; // Panjang dari propeller shaft ke crankcase belakang
        const startX = -(totalLength / 2);

        // 1. As Propeller Depan
        ctx.strokeStyle = c.moving;
        ctx.fillStyle = c.bg;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.rect(startX, -10, 40, 20); ctx.fill(); ctx.stroke();
        
        // Ulir propeller shaft
        ctx.beginPath(); ctx.moveTo(startX + 10, -10); ctx.lineTo(startX + 10, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(startX + 20, -10); ctx.lineTo(startX + 20, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(startX + 30, -10); ctx.lineTo(startX + 30, 10); ctx.stroke();

        // 2. Main Crankcase (Body mesin mirip drum/peluru)
        ctx.strokeStyle = c.outline;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX + 40, -25);
        ctx.lineTo(startX + 60, -45); // Melebar
        ctx.lineTo(startX + totalLength - 20, -45); 
        ctx.lineTo(startX + totalLength, -20); // Menyempit di belakang
        ctx.lineTo(startX + totalLength, 20);
        ctx.lineTo(startX + totalLength - 20, 45);
        ctx.lineTo(startX + 60, 45);
        ctx.lineTo(startX + 40, 25);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // 3. Render Kepala Silinder yang menonjol keluar dari crankcase
        const drawProtrudingCylinder = (x, isTop) => {
            const yOffset = isTop ? -45 : 45;
            const yDir = isTop ? -1 : 1;
            
            // Sirip Silinder
            ctx.strokeStyle = c.outline;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.beginPath();
            ctx.rect(x - 20, yOffset, 40, 35 * yDir);
            ctx.fill(); ctx.stroke();

            // Garis sirip pendingin horisontal
            ctx.beginPath();
            for(let i=1; i<=4; i++) {
                const finY = yOffset + (i * 7 * yDir);
                ctx.moveTo(x - 25, finY); ctx.lineTo(x + 25, finY);
            }
            ctx.stroke();

            // Cylinder Head & Valve Covers
            ctx.strokeStyle = c.moving;
            ctx.fillStyle = c.movingFaint;
            ctx.beginPath();
            ctx.arc(x, yOffset + (42 * yDir), 15, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            
            // Rocker arm covers
            ctx.fillStyle = c.bg;
            ctx.beginPath(); ctx.arc(x - 8, yOffset + (45 * yDir), 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(x + 8, yOffset + (45 * yDir), 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        };

        // Render Baris Silinder
        for (let row = 0; row < rowCount; row++) {
            const cx = startX + 80 + (row * spacing);
            drawProtrudingCylinder(cx, true);  // Silinder atas
            drawProtrudingCylinder(cx, false); // Silinder bawah
        }

        // 4. Garis Panel / Aksesoris Belakang
        ctx.strokeStyle = c.outline;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(startX + totalLength - 20, -45); ctx.lineTo(startX + totalLength - 20, 45); ctx.stroke();
        ctx.setLineDash([]);
    }

    static drawVRBank(ctx, bx, by, count, vrSpacing) {
        const bankWidth = (count * vrSpacing) + 40;
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        this.roundRect(ctx, bx, by - 55, bankWidth, 110, 12, true);

        for (let i = 0; i < count; i++) {
            const isEven = i % 2 !== 0;
            const cx = bx + 40 + (i * vrSpacing);
            const cy = by + (isEven ? 20 : -20);
            ctx.strokeStyle = this.colors.moving;
            ctx.fillStyle = 'rgba(147, 197, 253, 0.05)';
            ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = this.colors.outline;
            ctx.beginPath(); ctx.arc(cx, cy > by ? by + 48 : by - 48, 2, 0, Math.PI * 2); ctx.fill();
        }
    }

    static drawIndependentBank(ctx, bx, by, count, spacing) {
        const bankWidth = (count * spacing) + 40;
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        this.roundRect(ctx, bx, by - 42, bankWidth, 85, 10, true);

        for (let i = 0; i < count; i++) {
            const cx = bx + 45 + (i * spacing);
            ctx.strokeStyle = this.colors.moving;
            ctx.fillStyle = 'rgba(147, 197, 253, 0.05)';
            ctx.beginPath(); ctx.arc(cx, by, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    }

    static drawWankelTop(ctx, count) {
        const spacing = 45;
        const width = (count * spacing) + 40;
        const startX = -(width / 2);
        ctx.strokeStyle = this.colors.outline;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        this.roundRect(ctx, startX, -70, width, 140, 15, true);
        for (let i = 0; i < count; i++) {
            const x = startX + 25 + (i * spacing);
            ctx.strokeStyle = this.colors.outline;
            ctx.strokeRect(x, -65, 35, 130);
            ctx.strokeStyle = this.colors.moving;
            ctx.beginPath(); ctx.arc(x + 17.5, 0, 10, 0, Math.PI * 2); ctx.stroke();
        }
    }

    static drawEngineArchitecture(ctx, engine, phase) {
        if (engine.type === 'wankel') {
            this.drawWankel(ctx, phase);
            return;
        }

        const { type, cylinders } = engine;
        const c = this.colors;

        const valvetrain = (window.AppState?.config?.engine?.camshaft || 'DOHC').toLowerCase();
        const housingPath = this.getCachedPath(`housing_${type}_${valvetrain}`, () => {
            const p = new Path2D();
            if (type === 'inline') {
                if (valvetrain === 'dohc') {
                    // Rabbit Ears DOHC Block
                    p.moveTo(-30, -30); p.lineTo(-30, -20); p.lineTo(-50, -50); p.lineTo(-50, -100);
                    p.arc(-30, -100, 20, Math.PI, Math.PI * 1.5, false); p.lineTo(-10, -120);
                    p.lineTo(0, -100); p.lineTo(10, -120); p.lineTo(30, -120);
                    p.arc(30, -100, 20, Math.PI * 1.5, 0, false); p.lineTo(50, -50);
                    p.lineTo(30, -20); p.lineTo(30, -30);
                } else if (valvetrain === 'sohc') {
                    // Trapezoid SOHC Block
                    p.moveTo(-30, -30); p.lineTo(-30, -20); p.lineTo(-45, -40); p.lineTo(-45, -110);
                    p.lineTo(45, -110); p.lineTo(45, -40); p.lineTo(30, -20); p.lineTo(30, -30);
                } else {
                    // OHV / Pushrod Block
                    p.moveTo(-35, -30); p.lineTo(-35, -100); p.arc(-10, -100, 25, Math.PI, Math.PI * 1.5, false);
                    p.lineTo(25, -125); p.lineTo(25, -40); p.lineTo(45, -40); p.lineTo(45, -30);
                }
                p.arc(0, -30, 45, Math.PI, 0, true); p.closePath();
            } else if (type === 'v') {
                p.moveTo(0, -40); p.lineTo(-85, -125); p.lineTo(-100, -145);
                p.lineTo(-130, -115); p.lineTo(-45, -25);
                p.arc(0, -25, 55, Math.PI * 1.25, Math.PI * 1.75, false);
                p.lineTo(130, -115); p.lineTo(100, -145); p.lineTo(85, -125); p.closePath();
            } else if (type === 'vr') {
                p.moveTo(-55, -150); p.lineTo(55, -150); p.lineTo(55, -140);
                p.lineTo(45, -140); p.lineTo(40, -40);
                p.arc(0, -40, 50, 0, Math.PI, false);
                p.lineTo(-45, -140); p.lineTo(-55, -140); p.closePath();
            } else if (type === 'w') {
                p.moveTo(0, -15); p.lineTo(-70, -115); p.lineTo(-145, -55);
                p.lineTo(-45, 20); p.arc(0, 20, 55, Math.PI * 1.25, Math.PI * 1.75, false);
                p.lineTo(145, -55); p.lineTo(70, -115); p.closePath();
            } else if (type === 'boxer' || type === 'flat') {
                // Horizontal flat block based on provided SVG
                p.moveTo(-30, -40); p.lineTo(-115, -40); p.lineTo(-115, -50); 
                p.lineTo(-130, -50); p.lineTo(-130, 50); p.lineTo(-115, 50); p.lineTo(-115, 40);
                p.lineTo(-30, 40); p.arc(0, 0, 45, Math.PI * 0.7, Math.PI * 0.3, true);
                p.lineTo(115, 40); p.lineTo(115, 50); p.lineTo(130, 50); p.lineTo(130, -50); 
                p.lineTo(115, -50); p.lineTo(115, -40); p.lineTo(30, -40); p.closePath();
            }
            return p;
        });

        // Gambar blok mesin luar HANYA jika bukan Radial
        // Karena radial blok silindernya menyebar
        if (type !== 'radial') {
            ctx.strokeStyle = c.outline;
            ctx.lineWidth = 2;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
            ctx.fill(housingPath);
            ctx.stroke(housingPath);
        }

        const engineData = window.AppState?.config?.engine || {};
        const valvetrainType = (engineData.camshaft || 'DOHC').toLowerCase();
        const valvesPerCyl = engineData.valves || 4;

        if (type === 'inline') {
            this.drawFins(ctx, 0, -50, -110, 24, 12);
            this.drawCylinderInternal(ctx, 0, 0, phase);
        } else if (type === 'v') {
            ctx.save(); ctx.rotate(-45 * Math.PI / 180); this.drawFins(ctx, 0, -50, -90, 24, 12); this.drawCylinderInternal(ctx, 0, 0, phase); ctx.restore();
            ctx.save(); ctx.rotate(45 * Math.PI / 180); this.drawFins(ctx, 0, -50, -90, 24, 12); this.drawCylinderInternal(ctx, 0, 0, phase + Math.PI); ctx.restore();
        } else if (type === 'boxer' || type === 'flat') {
            // Horizontal fins for Boxer
            this.drawBoxerFins(ctx);
            // Left Bank (90 degrees CCW)
            ctx.save(); ctx.rotate(-Math.PI / 2); this.drawCylinderInternal(ctx, 0, 0, phase); ctx.restore();
            // Right Bank (90 degrees CW)
            ctx.save(); ctx.rotate(Math.PI / 2); this.drawCylinderInternal(ctx, 0, 0, phase + Math.PI); ctx.restore();
        } else if (type === 'vr') {
            ctx.save(); ctx.rotate(-10 * Math.PI / 180); this.drawCylinderInternal(ctx, 0, 0, phase); ctx.restore();
            ctx.save(); ctx.rotate(10 * Math.PI / 180); this.drawCylinderInternal(ctx, 0, 0, phase + Math.PI); ctx.restore();
        } else if (type === 'w') {
            const angles = [-43.5, -28.5, 28.5, 43.5];
            angles.forEach((a, i) => {
                ctx.save(); ctx.rotate(a * Math.PI / 180);
                this.drawCylinderInternal(ctx, 0, 0, phase + (i * Math.PI / 2));
                ctx.restore();
            });
        } else if (type === 'radial') {
            const count = cylinders || 7;
            for (let i = 0; i < count; i++) {
                ctx.save(); ctx.rotate((i / count) * 360 * Math.PI / 180);
                this.drawCylinderInternal(ctx, 0, 0, phase + (i * 0.5));
                ctx.restore();
            }
        }

        this.drawCrankshaft(ctx, 0, 0, phase);
    }

    static drawFins(ctx, x, startY, endY, blockWidth, finExtend) {
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = startY; y >= endY; y -= 10) {
            ctx.moveTo(x - blockWidth / 2 - finExtend, y);
            ctx.lineTo(x + blockWidth / 2 + finExtend, y);
        }
        ctx.stroke();
    }

    static drawBoxerFins(ctx) {
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = -12; y <= 12; y += 8) {
            ctx.moveTo(-115, y); ctx.lineTo(-130, y);
        }
        for (let y = -12; y <= 12; y += 8) {
            ctx.moveTo(115, y); ctx.lineTo(130, y);
        }
        ctx.stroke();
    }

    static drawCylinderInternal(ctx, x, y, phase) {
        const c = this.colors;
        const crankRadius = 30;
        const conrodLength = 85;
        const pinX = Math.sin(phase) * crankRadius;
        const pinY = Math.cos(phase) * crankRadius;
        const pistonY = -Math.sqrt(Math.pow(conrodLength, 2) - Math.pow(pinX, 2)) + pinY;

        ctx.save();
        ctx.translate(x, y);

        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.moveTo(-22, -10); ctx.lineTo(-22, -145);
        ctx.moveTo(22, -10); ctx.lineTo(22, -145);
        ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1.0;

        ctx.strokeStyle = c.moving;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = c.movingFaint;
        this.roundRect(ctx, -22, pistonY - 25, 44, 30, 4, true);

        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-22, pistonY - 15); ctx.lineTo(22, pistonY - 15);
        ctx.moveTo(-22, pistonY - 8); ctx.lineTo(22, pistonY - 8);
        ctx.stroke();

        ctx.fillStyle = c.bg;
        ctx.beginPath(); ctx.arc(0, pistonY, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = c.moving;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, pistonY); ctx.lineTo(pinX, pinY); ctx.stroke();
        ctx.lineCap = 'butt';

        ctx.fillStyle = c.moving;
        ctx.beginPath(); ctx.arc(pinX, pinY, 5, 0, Math.PI * 2); ctx.fill();

        ctx.restore();
    }

    static drawCrankshaft(ctx, x, y, phase) {
        const c = this.colors;
        ctx.save();
        ctx.translate(x, y);

        ctx.strokeStyle = c.outline;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        const cwX = -Math.sin(phase) * 15;
        const cwY = -Math.cos(phase) * 15;
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.beginPath(); ctx.arc(cwX, cwY, 10, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = c.outline;
        ctx.fillStyle = c.bg;
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    static drawWankel(ctx, phase) {
        const housingPath = this.getCachedPath('wankel_housing', () => {
            const p = new Path2D();
            p.moveTo(0, -130);
            p.bezierCurveTo(90, -130, 150, -60, 150, 0);
            p.bezierCurveTo(150, 60, 90, 130, 0, 130);
            p.bezierCurveTo(-90, 130, -150, 60, -150, 0);
            p.bezierCurveTo(-150, -60, -90, -130, 0, -130);
            return p;
        });
        const chamberPath = this.getCachedPath('wankel_chamber', () => {
            const p = new Path2D();
            p.moveTo(0, -100);
            p.bezierCurveTo(75, -100, 125, -45, 125, 0);
            p.bezierCurveTo(125, 45, 75, 100, 0, 100);
            p.bezierCurveTo(-75, 100, -125, 45, -125, 0);
            p.bezierCurveTo(-125, -45, -75, -100, 0, -100);
            return p;
        });
        ctx.save();
        ctx.strokeStyle = this.colors.outline;
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
        ctx.fill(housingPath); ctx.stroke(housingPath);

        ctx.strokeStyle = this.colors.moving;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = 'rgba(147, 197, 253, 0.05)';
        ctx.fill(chamberPath); ctx.stroke(chamberPath);

        this.drawWankelPorts(ctx);
        this.drawWankelRotor(ctx, phase);
        ctx.restore();
    }

    static drawWankelPorts(ctx) {
        ctx.strokeStyle = this.colors.outline;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath(); ctx.moveTo(75, -45); ctx.lineTo(120, -45); ctx.lineTo(120, -25); ctx.lineTo(85, -25); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(85, 25); ctx.lineTo(120, 25); ctx.lineTo(120, 45); ctx.lineTo(75, 45); ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = this.colors.accent;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-85, -20); ctx.lineTo(-115, -20); ctx.moveTo(-85, 20); ctx.lineTo(-115, 20); ctx.stroke();
    }

    static drawWankelRotor(ctx, phase) {
        ctx.save();
        const orbitRadius = 12;
        ctx.translate(Math.cos(phase) * orbitRadius, Math.sin(phase) * orbitRadius);
        ctx.rotate(phase / 3);

        ctx.strokeStyle = this.colors.moving;
        ctx.lineWidth = 2.5;
        ctx.fillStyle = 'rgba(147, 197, 253, 0.1)';
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.quadraticCurveTo(55, 0, 43, 25);
        ctx.quadraticCurveTo(0, 55, -43, 25);
        ctx.quadraticCurveTo(-55, 0, 0, -50);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = this.colors.accent;
        ctx.beginPath(); ctx.arc(0, -50, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(43, 25, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-43, 25, 3, 0, Math.PI * 2); ctx.fill();

        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = this.colors.outline;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
    }

    static roundRect(ctx, x, y, width, height, radius, fill = false) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        if (fill) ctx.fill();
        ctx.stroke();
    }
}

window.EngineVisualizer = EngineVisualizer;
