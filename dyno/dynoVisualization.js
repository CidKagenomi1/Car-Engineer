/**
 * Dyno Visualization & Animation logic
 */

class DynoVisualization {
    static init() {
        this.btnSimulate = safeGetElement('btn-run-dyno', 'Dyno');
        this.gaugeRPM = safeGetElement('dyno-rpm', 'Dyno');
        this.gaugeHP = safeGetElement('dyno-hp', 'Dyno');
        this.gaugeTorque = safeGetElement('dyno-torque', 'Dyno');
        this.gaugeSpeed = safeGetElement('dyno-speed', 'Dyno'); // Added to HTML below
    }

    static runSimulation(config) {
        if (AppState.isSimulating) return;
        
        const curveData = DynoSimulation.calculatePerformanceCurve(config);
        if (!curveData || !curveData.hpPoints.length) return;

        AppState.isSimulating = true;
        this._lastBucket = null;
        
        if (this.btnSimulate) {
            this.btnSimulate.disabled = true;
            this.btnSimulate.textContent = '⌛ RUNNING...';
        }

        const duration = 3000; 
        const startTime = performance.now();
        const fullHPPoints = [];
        const fullTorquePoints = [];

        return new Promise(resolve => {
            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easedProgress = this.easeInOutCubic(progress);
                
                const currentRPM = easedProgress * curveData.maxRPM;
                const currentPerf = DynoSimulation.calculateInstantaneousPerformance(currentRPM, config);
                
                // Update gauges
                if (this.gaugeRPM) this.gaugeRPM.textContent = Math.round(currentRPM).toLocaleString();
                if (this.gaugeHP) this.gaugeHP.textContent = currentPerf.hp.toFixed(1);
                if (this.gaugeTorque) this.gaugeTorque.textContent = currentPerf.torque.toFixed(1);
                
                // Speed estimation (320km/h scale)
                if (this.gaugeSpeed) {
                    const speed = (currentRPM / curveData.maxRPM) * 320;
                    this.gaugeSpeed.textContent = Math.round(speed);
                }

                // Update Engine Animation RPM
                if (window.EngineVisualizer) {
                    EngineVisualizer.updateRPM(currentRPM);
                }

                // Add points to curve every ~100 RPM
                const rpmBucket = Math.floor(currentRPM / 100);
                if (!this._lastBucket || rpmBucket !== this._lastBucket || progress === 1) {
                    this._lastBucket = rpmBucket;
                    fullHPPoints.push({ x: currentRPM, y: currentPerf.hp });
                    fullTorquePoints.push({ x: currentRPM, y: currentPerf.torque });
                }

                // Draw frame
                DynoRenderer.drawFrame(fullHPPoints, fullTorquePoints, curveData.maxRPM);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    AppState.isSimulating = false;
                    if (this.btnSimulate) {
                        this.btnSimulate.disabled = false;
                        this.btnSimulate.textContent = '⚙️ DYNO SWEEP';
                    }
                    this.showAnalysis(config, curveData);
                    resolve();
                }
            };
            requestAnimationFrame(animate);
        });
    }

    static showAnalysis(config, curveData) {
        const analysisEl = document.getElementById('dyno-analysis');
        const textEl = document.getElementById('dyno-analysis-text');
        if (!analysisEl || !textEl) return;

        const maxHP = Math.round(Math.max(...curveData.hpPoints.map(p => p.y)));
        const maxTorque = Math.round(Math.max(...curveData.torquePoints.map(p => p.y)));
        
        // Save tested performance numbers to config.results (the "hp fix" and "torque fix")
        config.results.hp = maxHP;
        config.results.torque = maxTorque;
        
        // Lock in current configuration as the dynoed config
        if (window.AppState) {
            window.AppState.lastDynoedConfig = JSON.stringify({
                engine: {
                    type: config.engine.type,
                    cylinders: config.engine.cylinders,
                    bore: config.engine.bore,
                    stroke: config.engine.stroke,
                    camshaft: config.engine.camshaft,
                    valves: config.engine.valves,
                    vvt: config.engine.vvt,
                    material: config.engine.material,
                    aspiration: config.engine.aspiration,
                    fuelSystem: config.engine.fuelSystem,
                    wankelPorting: config.engine.wankelPorting,
                    exhaustHeader: config.engine.exhaustHeader,
                    exhaustLayout: config.engine.exhaustLayout,
                    exhaustCat: config.engine.exhaustCat,
                    customTurbos: config.engine.customTurbos,
                    isTwincharged: config.engine.isTwincharged,
                    redline: config.engine.redline
                },
                hybrid: config.hybrid
            });
        }
        
        analysisEl.style.display = 'block';
        
        // Tampilkan peta di samping analisis
        const trackMap = document.getElementById('track-map-container');
        if (trackMap) trackMap.style.display = 'block';

        textEl.innerHTML = `
            The <strong>${config.engine.type.toUpperCase()}</strong> engine peaked at <strong>${Math.round(maxHP)} HP</strong> and <strong>${Math.round(maxTorque)} Nm</strong>. 
            Power delivery is ${maxHP > 1000 ? 'extremely violent' : 'smooth'} through the ${config.engine.redline} RPM range.
        `;

        // Refresh UI state
        if (window.calculateSpecs) {
            window.calculateSpecs();
        }
    }

    static easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
}

window.DynoVisualization = DynoVisualization;
