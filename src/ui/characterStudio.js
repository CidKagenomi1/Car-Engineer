/**
 * Character Studio Controller
 * Car Engineer: Character Tuning Foundation
 */

import { carState } from '../core/carState.js';
import { VARIABLE_METADATA } from '../core/carSchema.js';
import { SAMPLE_PRESETS } from '../presets/sampleCars.js';

const categoryLabels = {
    chassis: '1. Chassis (Rangka, Dimensi & Bobot)',
    powertrain: '2. Powertrain (Karakter Tenaga Mesin)',
    drivetrain: '3. Drivetrain (Penyaluran Traksi & LSD)',
    suspension: '4. Suspension (Kaki-kaki & Redaman)',
    tires: '5. Tires (Senyawa & Dimensi Ban)',
    controlSystem: '6. Control System (Bantuan Elektronik vs Raw)'
};

function initUI() {
    const container = document.getElementById('tuning-container');
    const currentConfig = carState.getConfig();

    // 1. Build Tuning Cards for all 6 Categories
    for (const [catKey, metaFields] of Object.entries(VARIABLE_METADATA)) {
        const card = document.createElement('section');
        card.className = 'tuning-category';
        
        const catTitle = categoryLabels[catKey] || catKey.toUpperCase();
        card.innerHTML = `
            <div class="category-header">
                <span class="category-title"><span class="category-indicator"></span> ${catTitle}</span>
            </div>
            <div class="param-grid" id="grid-${catKey}"></div>
        `;
        container.appendChild(card);

        const grid = card.querySelector(`#grid-${catKey}`);

        // Inject fields for this category
        for (const [fieldKey, meta] of Object.entries(metaFields)) {
            const field = document.createElement('div');
            field.className = 'param-field';

            const val = currentConfig[catKey][fieldKey];
            field.innerHTML = `
                <div class="param-label">
                    <span>${meta.label}</span>
                    <span class="param-val" id="val-${catKey}-${fieldKey}">${val} ${meta.unit}</span>
                </div>
                <input type="range" 
                    id="slider-${catKey}-${fieldKey}" 
                    min="${meta.min}" 
                    max="${meta.max}" 
                    step="${meta.step}" 
                    value="${val}">
            `;
            grid.appendChild(field);

            // Bind slider listener
            const slider = field.querySelector('input[type="range"]');
            slider.addEventListener('input', (e) => {
                const numVal = parseFloat(e.target.value);
                carState.setVariable(catKey, fieldKey, numVal);
            });
        }

        // Add Drive Layout selector for Drivetrain
        if (catKey === 'drivetrain') {
            const dtSelectField = document.createElement('div');
            dtSelectField.className = 'param-field';
            dtSelectField.innerHTML = `
                <div class="param-label"><span>Drive Layout Type</span><span class="param-val">AWD / RWD / FWD</span></div>
                <select id="select-drive-layout">
                    <option value="awd" ${currentConfig.drivetrain.driveType === 'awd' ? 'selected' : ''}>AWD (All-Wheel Drive)</option>
                    <option value="rwd" ${currentConfig.drivetrain.driveType === 'rwd' ? 'selected' : ''}>RWD (Rear-Wheel Drive)</option>
                    <option value="fwd" ${currentConfig.drivetrain.driveType === 'fwd' ? 'selected' : ''}>FWD (Front-Wheel Drive)</option>
                </select>
            `;
            grid.prepend(dtSelectField);
            dtSelectField.querySelector('select').addEventListener('change', (e) => {
                carState.setVariable('drivetrain', 'driveType', e.target.value);
            });
        }

        // Add Tire Compound selector for Tires
        if (catKey === 'tires') {
            const tireSelectField = document.createElement('div');
            tireSelectField.className = 'param-field';
            tireSelectField.innerHTML = `
                <div class="param-label"><span>Tire Compound</span><span class="param-val">Grip & Compound</span></div>
                <select id="select-tire-compound">
                    <option value="semi-slick" ${currentConfig.tires.compound === 'semi-slick' ? 'selected' : ''}>Semi-Slick (Track Day)</option>
                    <option value="performance-sport" ${currentConfig.tires.compound === 'performance-sport' ? 'selected' : ''}>Performance Sport</option>
                    <option value="street-touring" ${currentConfig.tires.compound === 'street-touring' ? 'selected' : ''}>Street Touring</option>
                    <option value="drift-hard" ${currentConfig.tires.compound === 'drift-hard' ? 'selected' : ''}>Drift Hard Compound</option>
                    <option value="full-slick" ${currentConfig.tires.compound === 'full-slick' ? 'selected' : ''}>Full Racing Slick</option>
                </select>
            `;
            grid.prepend(tireSelectField);
            tireSelectField.querySelector('select').addEventListener('change', (e) => {
                carState.setVariable('tires', 'compound', e.target.value);
            });
        }
    }

    // 2. Preset Buttons Wiring
    document.querySelectorAll('.btn-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-preset').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const presetId = btn.getAttribute('data-preset');
            const targetPreset = SAMPLE_PRESETS.find(p => p.id === presetId);
            if (targetPreset) {
                carState.loadConfig(targetPreset.config);
                syncSlidersWithConfig(targetPreset.config);
            }
        });
    });

    // 3. Chart Mode Switcher Buttons Wiring
    document.querySelectorAll('.btn-chart-mode').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-chart-mode').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentChartMode = btn.getAttribute('data-mode') || 'all';
            const titles = {
                all: 'ALL PERFORMANCE CHARTS (7-VIEW GRID)',
                dna: 'DNA RADAR',
                friction: 'G-G FRICTION CIRCLE',
                slip: 'TIRE SLIP ANGLE (PACEJKA)',
                corners: '4-CORNER DYNAMIC LOADS',
                surfaces: 'SURFACE ADAPTABILITY',
                throttle: 'THROTTLE & SPOOL MAP',
                braking: '100-0 BRAKE DYNAMICS'
            };
            const indicatorEl = document.getElementById('chart-mode-indicator');
            if (indicatorEl) indicatorEl.textContent = titles[currentChartMode] || currentChartMode.toUpperCase();
            if (lastCharacterData) renderActiveChart(lastCharacterData);
        });
    });

    // 4. Subscribe to Car State updates
    carState.subscribe((config, character) => {
        updateCharacterDashboard(config, character);
    });
}

let currentChartMode = 'all';
let lastCharacterData = null;

function syncSlidersWithConfig(config) {
    for (const [catKey, fields] of Object.entries(VARIABLE_METADATA)) {
        for (const [fieldKey, meta] of Object.entries(fields)) {
            const slider = document.getElementById(`slider-${catKey}-${fieldKey}`);
            const valEl = document.getElementById(`val-${catKey}-${fieldKey}`);
            const val = config[catKey]?.[fieldKey];
            if (slider && val !== undefined) slider.value = val;
            if (valEl && val !== undefined) valEl.textContent = `${val} ${meta.unit}`;
        }
    }
}

function updateCharacterDashboard(config, char) {
    lastCharacterData = char;

    // Archetype Banner
    const archEl = document.getElementById('char-archetype');
    if (archEl) archEl.textContent = char.archetype;
    const quoteEl = document.getElementById('char-quote');
    if (quoteEl) quoteEl.textContent = char.personalityQuote;

    // Balance Meter (-100 to +100)
    const balance = char.radar.balance;
    const balanceValEl = document.getElementById('char-balance-val');
    if (balanceValEl) {
        balanceValEl.textContent = balance > 0 ? `+${balance} (Oversteer)` : (balance < 0 ? `${balance} (Understeer)` : `0 (Neutral)`);
        balanceValEl.style.color = balance > 20 ? '#f59e0b' : (balance < -20 ? '#06b6d4' : '#10b981');
    }

    const indicator = document.getElementById('balance-indicator');
    if (indicator) {
        const posPct = ((balance + 100) / 200) * 100;
        indicator.style.left = `${Math.min(posPct, 50)}%`;
        indicator.style.width = `${Math.abs(posPct - 50)}%`;
        indicator.style.background = balance > 0 ? '#f59e0b' : '#06b6d4';
        if (balance > 0) indicator.style.left = '50%';
    }

    const verdictEl = document.getElementById('char-verdict');
    if (verdictEl) verdictEl.textContent = char.handlingVerdict;

    // Render Active Plotly Chart
    renderActiveChart(char);

    // Update Live Value Labels on sliders
    for (const [catKey, fields] of Object.entries(VARIABLE_METADATA)) {
        for (const [fieldKey, meta] of Object.entries(fields)) {
            const valEl = document.getElementById(`val-${catKey}-${fieldKey}`);
            const val = config[catKey]?.[fieldKey];
            if (valEl && val !== undefined) {
                valEl.textContent = `${val} ${meta.unit}`;
            }
        }
    }

    // Update Mathematical Physics Telemetry
    if (char.physics) {
        const p = char.physics;
        const kus = p.lateralTires.understeerGradientDegG;
        const kusStr = (kus > 0 ? `+${kus}` : `${kus}`) + ' °/G';
        
        const el0100 = document.getElementById('telemetry-0-100');
        if (el0100) el0100.textContent = `${p.performance.time0to100Sec} s`;

        const el1000 = document.getElementById('telemetry-100-0');
        if (el1000) el1000.textContent = `${p.braking.distance100To0M} m`;

        const elLatG = document.getElementById('telemetry-lateral-g');
        if (elLatG) elLatG.textContent = `${p.lateralTires.maxLateralG} G`;

        const kusEl = document.getElementById('telemetry-kus');
        if (kusEl) {
            kusEl.textContent = kusStr;
            kusEl.style.color = kus > 0.5 ? '#06b6d4' : (kus < -0.5 ? '#f59e0b' : '#10b981');
        }

        const elThrottleLat = document.getElementById('telemetry-throttle-lat');
        if (elThrottleLat) elThrottleLat.textContent = `${p.throttle.latencyMs} ms`;

        const elWetBrake = document.getElementById('telemetry-wet-brake');
        if (elWetBrake) elWetBrake.textContent = `${p.braking.wetDistanceM} m`;

        const elRollGrad = document.getElementById('telemetry-roll-grad');
        if (elRollGrad) elRollGrad.textContent = `${p.rollDynamics.rollGradientDegG} °/G`;

        const elGravelHike = document.getElementById('telemetry-gravel-hike');
        if (elGravelHike) elGravelHike.textContent = `${p.surfaces.gravelScore} / ${p.surfaces.inclineHikeScore}`;
    }

    // Race Engineer Technical Insights
    const engNotesEl = document.getElementById('engineer-notes-container');
    if (engNotesEl && char.physics?.engineerNotes) {
        engNotesEl.innerHTML = char.physics.engineerNotes.map(n => `
            <div style="background: #050507; border: 1px solid var(--border-dim); border-left: 2px solid #ffffff; padding: 5px 8px; border-radius: 2px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2px;">
                    <span style="font-size:0.68rem; font-weight:700; color: #ffffff; text-transform:uppercase; font-family:'JetBrains Mono', monospace; letter-spacing:0.4px;">${n.system}</span>
                    <span style="font-size:0.58rem; padding: 1px 5px; border-radius:1px; background: #141418; border: 1px solid var(--border-medium); color: #38bdf8; font-family:'JetBrains Mono', monospace; font-weight:700;">${n.status}</span>
                </div>
                <div style="font-size:0.7rem; color:var(--text-secondary); line-height:1.35;">${n.note}</div>
            </div>
        `).join('');
    }

    // Cornering Dynamics Breakdown
    const bList = document.getElementById('behavior-list');
    if (bList && char.behaviorBreakdown) {
        bList.innerHTML = char.behaviorBreakdown.map(b => `
            <div class="behavior-item">
                <div class="behavior-phase">${b.phase}</div>
                <div class="behavior-desc">${b.behavior}</div>
            </div>
        `).join('');
    }

    // Dynamic Corner Trajectory & Steering Tradeoff Visualizer
    updateCornerVisualizer(char);
}

function updateCornerVisualizer(char) {
    const balance = char.radar.balance;
    const kus = char.physics?.lateralTires?.understeerGradientDegG || 0;

    const badgeEl = document.getElementById('trajectory-badge');
    const pathEl = document.getElementById('svg-actual-path');
    const pathLabelEl = document.getElementById('svg-path-label');
    const carGroup = document.getElementById('svg-car-group');
    const carBody = document.getElementById('svg-car-body');
    const fwLeft = document.getElementById('svg-front-wheel-left');
    const fwRight = document.getElementById('svg-front-wheel-right');
    const arrowGroup = document.getElementById('svg-vector-arrow');
    const radiusEl = document.getElementById('tradeoff-radius-val');
    const demandEl = document.getElementById('tradeoff-demand-val');
    const descEl = document.getElementById('tradeoff-desc-val');

    const nominalRadiusM = 25.0;
    const deltaRadiusM = Math.round((kus * 1.6) * 10) / 10;
    const effectiveRadiusM = Math.max(12, Math.round((nominalRadiusM + deltaRadiusM) * 10) / 10);

    if (radiusEl) {
        const signStr = deltaRadiusM > 0 ? `+${deltaRadiusM}m` : (deltaRadiusM < 0 ? `${deltaRadiusM}m` : '±0.0m');
        radiusEl.textContent = `Turn Radius: ${effectiveRadiusM} m (${signStr})`;
        radiusEl.style.color = balance > 20 ? '#f59e0b' : (balance < -20 ? '#06b6d4' : '#10b981');
    }

    if (balance <= -15) {
        const pushPct = Math.min(1, Math.abs(balance) / 100);
        if (badgeEl) {
            badgeEl.textContent = `UNDERSTEER PUSH (+${Math.abs(deltaRadiusM)}m WIDE)`;
            badgeEl.style.background = 'rgba(6,182,212,0.15)';
            badgeEl.style.color = '#06b6d4';
        }
        if (pathEl) {
            const midY = 80 - pushPct * 32;
            pathEl.setAttribute('d', `M 60 160 Q 150 ${midY} 460 25`);
            pathEl.setAttribute('stroke', '#06b6d4');
        }
        if (pathLabelEl) {
            pathLabelEl.textContent = '━ Actual: Pushing Wide (Understeer)';
            pathLabelEl.setAttribute('fill', '#06b6d4');
        }

        const carX = 220 - pushPct * 30;
        const carY = 90 - pushPct * 25;
        const bodyAngle = -35 + pushPct * 12;
        const steerAngle = -30 - pushPct * 12;

        if (carGroup) carGroup.setAttribute('transform', `translate(${carX}, ${carY}) rotate(${bodyAngle})`);
        if (carBody) carBody.setAttribute('stroke', '#06b6d4');
        if (fwLeft) fwLeft.setAttribute('transform', `translate(-16, -17) rotate(${steerAngle})`);
        if (fwRight) fwRight.setAttribute('transform', `translate(16, -17) rotate(${steerAngle})`);

        if (arrowGroup) {
            arrowGroup.innerHTML = `
                <line x1="0" y1="-30" x2="0" y2="-68" stroke="#06b6d4" stroke-width="3" marker-end="url(#arrowUnder)" stroke-dasharray="3 3" />
                <text x="8" y="-52" font-size="8" fill="#06b6d4" font-family="'JetBrains Mono', monospace" font-weight="bold">PUSH</text>
            `;
        }

        if (demandEl) {
            demandEl.textContent = `⚠️ Kebutuhan Kemudi: Kebutuhan putaran setir ekstra (+${Math.min(35, Math.round(kus * 3.5))}° steering lock)`;
            demandEl.style.color = '#06b6d4';
        }
        if (descEl) {
            descEl.textContent = `Karakter Jalan Sempit / Touge: Moncong mobil mendorong keluar garis marka (pushing wide). Memerlukan ruang jalan lebih lebar untuk berbelok; di jalan sempit bertebing atau gang sempit, Anda berisiko menghantam pembatas luar jika kecepatan masuk (entry speed) terlalu tinggi.`;
        }

    } else if (balance >= 15) {
        const overPct = Math.min(1, balance / 100);
        if (badgeEl) {
            badgeEl.textContent = `OVERSTEER ROTATION (${deltaRadiusM}m TIGHT)`;
            badgeEl.style.background = 'rgba(245,158,11,0.15)';
            badgeEl.style.color = '#f59e0b';
        }
        if (pathEl) {
            const midY = 85 + overPct * 20;
            pathEl.setAttribute('d', `M 60 160 Q 210 ${midY} 440 65`);
            pathEl.setAttribute('stroke', '#f59e0b');
        }
        if (pathLabelEl) {
            pathLabelEl.textContent = '━ Actual: Tight Rotation / Slide';
            pathLabelEl.setAttribute('fill', '#f59e0b');
        }

        const carX = 240 + overPct * 20;
        const carY = 100 + overPct * 12;
        const bodyAngle = -38 - overPct * 28;
        const steerAngle = 8 + overPct * 24;

        if (carGroup) carGroup.setAttribute('transform', `translate(${carX}, ${carY}) rotate(${bodyAngle})`);
        if (carBody) carBody.setAttribute('stroke', '#f59e0b');
        if (fwLeft) fwLeft.setAttribute('transform', `translate(-16, -17) rotate(${steerAngle})`);
        if (fwRight) fwRight.setAttribute('transform', `translate(16, -17) rotate(${steerAngle})`);

        if (arrowGroup) {
            arrowGroup.innerHTML = `
                <path d="M -16 22 Q -28 35 -15 48" fill="none" stroke="#f59e0b" stroke-width="3" marker-end="url(#arrowOver)" />
                <text x="-36" y="38" font-size="8" fill="#f59e0b" font-family="'JetBrains Mono', monospace" font-weight="bold">SLIDE</text>
            `;
        }

        if (demandEl) {
            demandEl.textContent = `⚡ Kontrol Kemudi: Memerlukan counter-steering aktif (${Math.min(30, Math.round(balance * 0.28))}° lawan arah slide)`;
            demandEl.style.color = '#f59e0b';
        }
        if (descEl) {
            descEl.textContent = `Karakter Jalan Sempit / Touge: Ekor mobil berotasi cepat, memangkas radius putar menjadi jauh lebih tajam (${effectiveRadiusM}m). Membantu membelokkan mobil di tusuk konde/hairpin tanpa memutar setir banyak, namun menuntut respons counter-steering sigap agar buritan mobil tidak menyapu pembatas jalan.`;
        }

    } else {
        if (badgeEl) {
            badgeEl.textContent = `NEUTRAL APEX TRACKING (±0.0m)`;
            badgeEl.style.background = 'rgba(16,185,129,0.15)';
            badgeEl.style.color = '#10b981';
        }
        if (pathEl) {
            pathEl.setAttribute('d', `M 60 160 Q 175 80 400 35`);
            pathEl.setAttribute('stroke', '#10b981');
        }
        if (pathLabelEl) {
            pathLabelEl.textContent = '━ Actual: Ideal Apex Line';
            pathLabelEl.setAttribute('fill', '#10b981');
        }

        const carX = 230;
        const carY = 95;
        const bodyAngle = -35;
        const steerAngle = -12;

        if (carGroup) carGroup.setAttribute('transform', `translate(${carX}, ${carY}) rotate(${bodyAngle})`);
        if (carBody) carBody.setAttribute('stroke', '#10b981');
        if (fwLeft) fwLeft.setAttribute('transform', `translate(-16, -17) rotate(${steerAngle})`);
        if (fwRight) fwRight.setAttribute('transform', `translate(16, -17) rotate(${steerAngle})`);

        if (arrowGroup) {
            arrowGroup.innerHTML = `
                <line x1="0" y1="-28" x2="0" y2="-52" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrowNeutral)" />
            `;
        }

        if (demandEl) {
            demandEl.textContent = `✅ Input Kemudi: Netral & Linier (1:1 Ackermann linier)`;
            demandEl.style.color = '#10b981';
        }
        if (descEl) {
            descEl.textContent = `Karakter Jalan Sempit / Touge: Presisi sempurna, mobil mengukir garis ideal (${effectiveRadiusM}m) tanpa moncong melebar atau ekor melorot. Garis balap paling efisien dan memakan ruang jalan paling minimal.`;
        }
    }
}

function renderActiveChart(char) {
    if (!window.Plotly) return;

    const singleChartEl = document.getElementById('dna-plotly-chart');
    const allGridEl = document.getElementById('all-charts-grid');

    if (currentChartMode === 'all') {
        if (singleChartEl) singleChartEl.style.display = 'none';
        if (allGridEl) allGridEl.style.display = 'grid';

        renderPlotlyDnaChart(char, 'chart-grid-dna');
        renderPlotlyFrictionCircle(char, 'chart-grid-friction');
        renderPlotlyPacejka(char, 'chart-grid-slip');
        renderPlotlyCorners(char, 'chart-grid-corners');
        renderPlotlySurfaces(char, 'chart-grid-surfaces');
        renderPlotlyThrottle(char, 'chart-grid-throttle');
        renderPlotlyBraking(char, 'chart-grid-braking');
    } else {
        if (allGridEl) allGridEl.style.display = 'none';
        if (singleChartEl) singleChartEl.style.display = 'block';

        switch (currentChartMode) {
            case 'friction':
                renderPlotlyFrictionCircle(char, 'dna-plotly-chart');
                break;
            case 'slip':
                renderPlotlyPacejka(char, 'dna-plotly-chart');
                break;
            case 'corners':
                renderPlotlyCorners(char, 'dna-plotly-chart');
                break;
            case 'surfaces':
                renderPlotlySurfaces(char, 'dna-plotly-chart');
                break;
            case 'throttle':
                renderPlotlyThrottle(char, 'dna-plotly-chart');
                break;
            case 'braking':
                renderPlotlyBraking(char, 'dna-plotly-chart');
                break;
            case 'dna':
            default:
                renderPlotlyDnaChart(char, 'dna-plotly-chart');
                break;
        }
    }
}

/** 1. DNA Radar Chart */
function renderPlotlyDnaChart(char, targetId = 'dna-plotly-chart') {
    const latGGrip = Math.min(100, Math.round(((char.physics?.lateralTires?.maxLateralG || 1.0) / 1.5) * 100));
    const rollRigidity = Math.max(10, Math.min(100, Math.round(100 - ((char.physics?.rollDynamics?.rollGradientDegG || 2.0) * 20))));
    const isGrid = targetId !== 'dna-plotly-chart';

    const categories = [
        'Turn-In Agility',
        'Power Drama',
        'Traction Grip',
        'Control / Drift',
        'Analog Purity',
        'Lateral Grip',
        'Body Rigidity',
        'Turn-In Agility'
    ];

    const values = [
        char.radar.agility,
        char.radar.powerDrama,
        char.radar.traction,
        char.radar.controllability,
        char.radar.analogPurity,
        latGGrip,
        rollRigidity,
        char.radar.agility
    ];

    const data = [{
        type: 'scatterpolar',
        r: values,
        theta: categories,
        fill: 'toself',
        fillcolor: 'rgba(6, 182, 212, 0.22)',
        line: { color: '#06b6d4', width: 2.2 },
        marker: { color: '#38bdf8', size: 5 },
        hovertemplate: '<b>%{theta}</b>: %{r:.0f} / 100<extra></extra>'
    }];

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        margin: isGrid ? { t: 14, b: 14, l: 20, r: 20 } : { t: 20, b: 20, l: 28, r: 28 },
        polar: {
            bgcolor: '#000000',
            radialaxis: {
                visible: true,
                range: [0, 100],
                showline: false,
                showticklabels: false,
                gridcolor: 'rgba(255, 255, 255, 0.08)'
            },
            angularaxis: {
                color: '#71717a',
                gridcolor: 'rgba(255, 255, 255, 0.08)',
                linecolor: 'rgba(255, 255, 255, 0.15)',
                tickfont: {
                    size: isGrid ? 7.2 : 8.5,
                    family: 'Outfit, sans-serif',
                    color: '#a1a1aa'
                }
            }
        }
    };

    window.Plotly.react(targetId, data, layout, { displayModeBar: false, responsive: true });
}

/** 2. G-G Friction Circle / Traction Ellipse */
function renderPlotlyFrictionCircle(char, targetId = 'dna-plotly-chart') {
    const fc = char.physics?.frictionCircle;
    if (!fc || !fc.points) return;
    const isGrid = targetId !== 'dna-plotly-chart';

    const xVals = fc.points.map(p => p.lateralG);
    const yVals = fc.points.map(p => p.longitudinalG);
    // Close contour
    xVals.push(xVals[0]);
    yVals.push(yVals[0]);

    const envelopeTrace = {
        x: xVals,
        y: yVals,
        mode: 'lines',
        fill: 'toself',
        fillcolor: 'rgba(56, 189, 248, 0.12)',
        line: { color: '#38bdf8', width: 2.0, shape: 'spline' },
        name: 'Traction Envelope',
        hovertemplate: 'Lat: %{x:.2f} G | Long: %{y:.2f} G<extra></extra>'
    };

    const keyPoints = {
        x: [0, 0, -fc.maxLatG, fc.maxLatG],
        y: [fc.maxAccelG, -fc.maxBrakeG, 0, 0],
        mode: 'markers+text',
        marker: {
            color: ['#10b981', '#ef4444', '#38bdf8', '#38bdf8'],
            size: isGrid ? 5 : 7,
            symbol: 'circle'
        },
        text: ['+Accel', '-Brake', 'Left G', 'Right G'],
        textposition: ['top center', 'bottom center', 'middle left', 'middle right'],
        textfont: { size: isGrid ? 7.5 : 8.5, family: 'JetBrains Mono', color: '#a1a1aa' },
        hoverinfo: 'none',
        showlegend: false
    };

    const maxG = Math.max(fc.maxLatG, fc.maxBrakeG, fc.maxAccelG) * 1.25;

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        margin: isGrid ? { t: 15, b: 24, l: 30, r: 15 } : { t: 20, b: 30, l: 38, r: 20 },
        showlegend: false,
        xaxis: {
            title: { text: '◄ Left (G) | Right (G) ►', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [-maxG, maxG],
            zeroline: true,
            zerolinecolor: 'rgba(255, 255, 255, 0.25)',
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        },
        yaxis: {
            title: { text: '▼ Brake (G) | Accel (G) ▲', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [-maxG, maxG],
            zeroline: true,
            zerolinecolor: 'rgba(255, 255, 255, 0.25)',
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        }
    };

    window.Plotly.react(targetId, [envelopeTrace, keyPoints], layout, { displayModeBar: false, responsive: true });
}

/** 3. Multi-Surface Adaptability (Dry, Rain/Wet, Gravel, Hike) */
function renderPlotlySurfaces(char, targetId = 'dna-plotly-chart') {
    const s = char.physics?.surfaces || { dryAsphaltScore: 80, wetRainScore: 60, gravelScore: 50, inclineHikeScore: 70 };
    const isGrid = targetId !== 'dna-plotly-chart';
    
    const categories = ['Dry', 'Wet / Rain', 'Gravel', 'Hike'];
    const scores = [s.dryAsphaltScore, s.wetRainScore, s.gravelScore, s.inclineHikeScore];
    const colors = ['#38bdf8', '#0ea5e9', '#f59e0b', '#10b981'];

    const data = [{
        type: 'bar',
        x: categories,
        y: scores,
        marker: {
            color: colors,
            line: { color: 'rgba(255, 255, 255, 0.15)', width: 1.0 }
        },
        text: scores.map(v => `${v}`),
        textposition: 'outside',
        textfont: { size: isGrid ? 8 : 9, color: '#ffffff', family: 'JetBrains Mono' },
        hovertemplate: '<b>%{x}</b> Competence: %{y} / 100<extra></extra>'
    }];

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        margin: isGrid ? { t: 15, b: 24, l: 28, r: 15 } : { t: 20, b: 30, l: 32, r: 20 },
        yaxis: {
            range: [0, 115],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' },
            title: { text: 'Score (%)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } }
        },
        xaxis: {
            tickfont: { size: isGrid ? 8 : 9, color: '#a1a1aa', family: 'Outfit, sans-serif' },
            gridcolor: 'rgba(255, 255, 255, 0.05)'
        }
    };

    window.Plotly.react(targetId, data, layout, { displayModeBar: false, responsive: true });
}

/** 4. Throttle Response & Spool Latency Map */
function renderPlotlyThrottle(char, targetId = 'dna-plotly-chart') {
    const th = char.physics?.throttle;
    const curve = th?.pedalCurve || [];
    const latency = th?.latencyMs || 60;
    const isGrid = targetId !== 'dna-plotly-chart';

    const xVals = curve.map(c => c.pedalPct);
    const yVals = curve.map(c => c.torquePct);

    const linearTrace = {
        x: [0, 100],
        y: [0, 100],
        mode: 'lines',
        line: { color: 'rgba(255, 255, 255, 0.2)', dash: 'dot', width: 1.5 },
        name: 'Linear 1:1 Reference',
        hoverinfo: 'none'
    };

    const pedalTrace = {
        x: xVals,
        y: yVals,
        mode: 'lines+markers',
        line: { color: '#ffffff', width: 2.0, shape: 'spline' },
        marker: { color: '#38bdf8', size: isGrid ? 3.5 : 4.5 },
        name: 'Pedal-to-Torque Map',
        hovertemplate: 'Pedal: %{x}% ➔ Torque: %{y}%<extra></extra>'
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        margin: isGrid ? { t: 15, b: 24, l: 30, r: 15 } : { t: 20, b: 30, l: 38, r: 20 },
        showlegend: false,
        annotations: [{
            xref: 'paper',
            yref: 'paper',
            x: 0.05,
            y: 0.92,
            text: `Latency: <b>${latency} ms</b>`,
            showarrow: false,
            font: { size: isGrid ? 8 : 9, color: '#ffffff', family: 'JetBrains Mono' },
            bgcolor: '#141418',
            bordercolor: '#27272a',
            borderwidth: 1,
            borderpad: 2.5
        }],
        xaxis: {
            title: { text: 'Pedal Travel (%)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [0, 102],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        },
        yaxis: {
            title: { text: 'Torque (%)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [0, 105],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        }
    };

    window.Plotly.react(targetId, [linearTrace, pedalTrace], layout, { displayModeBar: false, responsive: true });
}

/** 5. 100-0 Braking Dynamics & Load Transfer */
function renderPlotlyBraking(char, targetId = 'dna-plotly-chart') {
    const br = char.physics?.braking || { distance100To0M: 35, wetDistanceM: 52, maxDecelG: 1.15, frontAxleLoadPct: 72 };
    const isGrid = targetId !== 'dna-plotly-chart';

    const categories = ['Dry Asphalt 100-0', 'Rain / Wet 100-0'];
    const distances = [br.distance100To0M, br.wetDistanceM];
    const colors = ['#38bdf8', '#0ea5e9'];

    const data = [{
        type: 'bar',
        x: categories,
        y: distances,
        marker: {
            color: colors,
            line: { color: 'rgba(255, 255, 255, 0.15)', width: 1.0 }
        },
        text: distances.map(d => `${d} m`),
        textposition: 'outside',
        textfont: { size: isGrid ? 8.5 : 9.5, color: '#ffffff', family: 'JetBrains Mono' },
        hovertemplate: '<b>%{x}</b>: %{y} m<extra></extra>'
    }];

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        margin: isGrid ? { t: 15, b: 24, l: 30, r: 15 } : { t: 20, b: 30, l: 38, r: 20 },
        annotations: [{
            xref: 'paper',
            yref: 'paper',
            x: 0.95,
            y: 0.92,
            xanchor: 'right',
            text: `Decel: <b>${br.maxDecelG} G</b> | Dive: <b>${br.frontAxleLoadPct}%</b>`,
            showarrow: false,
            font: { size: isGrid ? 8 : 9, color: '#ffffff', family: 'JetBrains Mono' },
            bgcolor: '#141418',
            bordercolor: '#27272a',
            borderwidth: 1,
            borderpad: 2.5
        }],
        yaxis: {
            title: { text: 'Distance (M)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [0, Math.max(70, br.wetDistanceM * 1.25)],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        },
        xaxis: {
            tickfont: { size: isGrid ? 8 : 9, color: '#a1a1aa', family: 'Outfit, sans-serif' },
            gridcolor: 'rgba(255, 255, 255, 0.05)'
        }
    };

    window.Plotly.react(targetId, data, layout, { displayModeBar: false, responsive: true });
}

/** 6. Pacejka Magic Formula Tire Lateral Grip Curve */
function renderPlotlyPacejka(char, targetId = 'dna-plotly-chart') {
    const pac = char.physics?.pacejka;
    if (!pac || !pac.points) return;
    const isGrid = targetId !== 'dna-plotly-chart';

    const xVals = pac.points.map(p => p.slipAngleDeg);
    const yFront = pac.points.map(p => p.frontLateralForceN);
    const yRear = pac.points.map(p => p.rearLateralForceN);

    const traceFront = {
        x: xVals,
        y: yFront,
        mode: 'lines',
        name: `Front (${pac.peakAlphaFront}°: ${pac.maxFyFront} N)`,
        line: { color: '#38bdf8', width: 2.0, shape: 'spline' },
        hovertemplate: 'Front: %{y} N at %{x}°<extra></extra>'
    };

    const traceRear = {
        x: xVals,
        y: yRear,
        mode: 'lines',
        name: `Rear (${pac.peakAlphaRear}°: ${pac.maxFyRear} N)`,
        line: { color: '#f59e0b', width: 2.0, shape: 'spline' },
        hovertemplate: 'Rear: %{y} N at %{x}°<extra></extra>'
    };

    const peakPoints = {
        x: [pac.peakAlphaFront, pac.peakAlphaRear],
        y: [pac.maxFyFront, pac.maxFyRear],
        mode: 'markers',
        marker: { color: ['#ffffff', '#fbbf24'], size: isGrid ? 5 : 7, symbol: 'diamond' },
        hoverinfo: 'none',
        showlegend: false
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        margin: isGrid ? { t: 20, b: 24, l: 30, r: 15 } : { t: 25, b: 30, l: 38, r: 20 },
        showlegend: true,
        legend: {
            orientation: 'h',
            y: 1.15,
            x: 0,
            font: { size: isGrid ? 7.5 : 8.5, color: '#a1a1aa', family: 'Outfit, sans-serif' }
        },
        xaxis: {
            title: { text: 'Slip Angle α (°)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [0, 16.5],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        },
        yaxis: {
            title: { text: 'Fy (N)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        }
    };

    window.Plotly.react(targetId, [traceFront, traceRear, peakPoints], layout, { displayModeBar: false, responsive: true });
}

/** 7. 4-Corner Dynamic Load Transfers */
function renderPlotlyCorners(char, targetId = 'dna-plotly-chart') {
    const cw = char.physics?.cornerWeights;
    if (!cw) return;
    const isGrid = targetId !== 'dna-plotly-chart';

    const corners = ['FL', 'FR', 'RL', 'RR'];
    const staticWeights = [cw.static.flKg, cw.static.frKg, cw.static.rlKg, cw.static.rrKg];
    const brakeWeights = [cw.braking100To0.flKg, cw.braking100To0.frKg, cw.braking100To0.rlKg, cw.braking100To0.rrKg];

    const traceStatic = {
        name: 'Static',
        type: 'bar',
        x: corners,
        y: staticWeights,
        marker: { color: '#3f3f46' },
        text: staticWeights.map(w => `${w}`),
        textposition: 'outside',
        textfont: { size: isGrid ? 7.5 : 8.5, color: '#a1a1aa', family: 'JetBrains Mono' }
    };

    const traceBrake = {
        name: 'Brake Dive',
        type: 'bar',
        x: corners,
        y: brakeWeights,
        marker: { color: '#38bdf8' },
        text: brakeWeights.map(w => `${w}`),
        textposition: 'outside',
        textfont: { size: isGrid ? 7.5 : 8.5, color: '#ffffff', family: 'JetBrains Mono' }
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: '#000000',
        barmode: 'group',
        margin: isGrid ? { t: 20, b: 24, l: 30, r: 15 } : { t: 25, b: 30, l: 38, r: 20 },
        showlegend: true,
        legend: {
            orientation: 'h',
            y: 1.15,
            x: 0,
            font: { size: isGrid ? 7.5 : 8.5, color: '#a1a1aa', family: 'Outfit, sans-serif' }
        },
        xaxis: {
            tickfont: { size: isGrid ? 7.5 : 8, color: '#a1a1aa', family: 'Outfit, sans-serif' },
            gridcolor: 'rgba(255, 255, 255, 0.05)'
        },
        yaxis: {
            title: { text: 'Load (Kg)', font: { size: isGrid ? 7.5 : 8, color: '#71717a' } },
            range: [0, Math.max(...brakeWeights, ...staticWeights) * 1.25],
            gridcolor: 'rgba(255, 255, 255, 0.08)',
            tickfont: { size: isGrid ? 7.5 : 8.5, color: '#71717a', family: 'JetBrains Mono' }
        }
    };

    window.Plotly.react(targetId, [traceStatic, traceBrake], layout, { displayModeBar: false, responsive: true });
}

// Global bootstrap
window.addEventListener('DOMContentLoaded', initUI);
