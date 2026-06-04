/**
 * Track & High-Speed Simulation Physics
 */

class TrackSimulation {
    static runAutobahnTest(config) {
        const r = config.results;
        const u = config.undercarriage;
        
        // 1. Wheel Horsepower (15% loss)
        const wheelHP = r.hp * 0.85;
        const powerWatts = wheelHP * 745.7;

        // 2. Physics Constants
        const airDensity = 1.225;
        let frontalArea = 2.1; 
        if (config.exterior.chassis === 'ladder') frontalArea = 2.6;
        if (config.exterior.chassis === 'monocoque') frontalArea = 1.8; // Improved for hypercars
        
        const dragCoeff = r.drag || 0.32;
        const rollingResist = 0.015 * r.weight * 9.81;

        // 3. Solve for V (Drag + Rolling Resistance)
        let v = 1;
        // Higher resolution solver for ultra-high speeds
        for (let i = 0; i < 1000; i++) {
            // Drag increases with the SQUARE of velocity
            const dragForce = 0.5 * airDensity * dragCoeff * frontalArea * v * v;
            const requiredPower = (dragForce + rollingResist) * v;
            if (requiredPower > powerWatts) break;
            v += 0.5;
        }

        let topSpeedKMH = v * 3.6;

        // --- CHEAT CONSEQUENCE: FLIGHT ---
        if (AppState.cheatsActive && topSpeedKMH > 500 && r.downforce < 100) {
            return this.showResultModal('🚨 CATASTROPHIC AERO FAILURE', `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 5rem; margin-bottom: 1rem;">✈️</div>
                    <h2 style="color: #ef4444; margin-bottom: 1rem;">YOUR CAR IS FLYING</h2>
                    <p style="color: #cbd5e1; line-height: 1.6;">
                        At ${Math.round(topSpeedKMH)} KM/H, the air pressure under your car became greater than the downforce. 
                        The front end lifted off the asphalt and the car performed a double backflip into the woods.
                    </p>
                    <div style="margin-top: 2rem; padding: 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; color: #ef4444;">
                        <strong>RESULT: TOTAL LOSS</strong><br>
                        "I told you physics always wins! You can't just delete drag and expect to stay on the ground!" - Head Engineer
                    </div>
                </div>
            `);
        }

        // 4. Realistic Gearing Limit
        const gearCount = parseInt(u.gearCount) || 6;
        // A modern hypercar with 7-8 gears should not be capped at 400.
        const gearCap = 250 + (gearCount * 45); // 6 gears = 520, 8 gears = 610
        
        if (topSpeedKMH > gearCap) {
            // Efficiency drop after maxing gears
            topSpeedKMH = gearCap + ((topSpeedKMH - gearCap) * 0.3);
        }

        topSpeedKMH = Math.round(topSpeedKMH);

        // 5. Realistic Acceleration with Traction Limits
        // Power-to-weight calculation
        let accel100 = (r.weight * 27.7) / (powerWatts * 0.85 + 1);
        
        // Traction Floor: Even a Rimac or Bugatti can't break ~1.5s on road tires.
        let tractionFloor = 2.2; // Base FWD/RWD limit
        if (u.drive === 'awd') tractionFloor = 1.65; // AWD hypercar limit
        if (r.weight < 1000) tractionFloor -= 0.1; // Lightweight bonus
        
        if (accel100 < tractionFloor) {
            // Diminishing returns as we hit the grip wall
            accel100 = tractionFloor + (accel100 * 0.1); 
        }
        
        this.showResultModal('Autobahn High-Speed Report', `
            <div style="text-align: center; padding: 1rem;">
                <div style="font-size: 3.5rem; font-weight: bold; color: #fbbf24; margin-bottom: 0.5rem; text-shadow: 0 0 20px rgba(251,191,36,0.3);">${topSpeedKMH} <span style="font-size: 1.5rem;">KM/H</span></div>
                <p style="color: #94a3b8; margin-bottom: 2rem;">Aero-Limited Top Speed (Autobahn)</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem;">
                    <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; border: 1px solid #334155;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: #3b82f6;">${accel100.toFixed(2)}s</div>
                        <div style="font-size: 0.8rem; color: #64748b; text-transform: uppercase;">0-100 KM/H</div>
                    </div>
                    <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; border: 1px solid #334155;">
                        <div style="font-size: 1.5rem; font-weight: bold; color: #3b82f6;">${(topSpeedKMH/1.609).toFixed(0)}</div>
                        <div style="font-size: 0.8rem; color: #64748b; text-transform: uppercase;">MPH TOP SPEED</div>
                    </div>
                </div>

                <div style="text-align: left; background: rgba(59, 130, 246, 0.05); padding: 1.5rem; border-radius: 10px; border-left: 4px solid #3b82f6;">
                    <h4 style="margin: 0 0 10px 0; color: #3b82f6; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 1px;">Master Mechanic's Autobahn Critique:</h4>
                    <p style="font-size: 0.9rem; line-height: 1.6; color: #cbd5e1; margin: 0; font-style: italic;">
                        "Listen here, ${r.hp > 2000 ? 'this isn\'t a car, it\'s a low-flying jet' : 'we have some decent speed here'}. 
                        At ${topSpeedKMH} km/h, the air is basically solid. Your ${config.exterior.aeroRear} is ${r.drag > 0.4 ? 'creating way too much drag' : 'slicing through the wind perfectly'}. 
                        Regarding that ${accel100.toFixed(2)}s launch... we're at the absolute limit of what the tires can handle without turning into smoke. 
                        ${topSpeedKMH > 480 ? 'We had to use specialized aerospace-grade tires for this run.' : ''} 
                        If you want more top end, drop the downforce. If you want more launch, drop the weight. Physics always wins, but you're giving it a hell of a fight!"
                    </p>
                </div>
            </div>
        `);
    }

    static runNurburgringTest(config) {
        const r = config.results;
        let baseSeconds = 600;
        baseSeconds -= (r.hp / 20); // Balanced for high power
        baseSeconds += (r.weight / 100) * 10;
        baseSeconds -= (r.handling * 1.8);
        baseSeconds -= (r.downforce / 4);
        if (r.reliability < 40) baseSeconds += (40 - r.reliability) * 2;

        // Chaos System: Initial variation
        let lapSeconds = baseSeconds + (Math.random() * 10 - 5); 

        const minutes = Math.floor(lapSeconds / 60);
        const remainingSeconds = (lapSeconds % 60).toFixed(3);
        const timeStr = `${minutes}:${remainingSeconds.padStart(6, '0')}`;

        this.showSimulationModal(config, lapSeconds, timeStr);
    }

    static showSimulationModal(config, lapSeconds, finalTimeStr) {
        if (window.ReviewSimulationUI) ReviewSimulationUI.injectStyles();
        
        const modal = document.createElement('div');
        modal.className = 'review-modal-overlay';
        modal.innerHTML = `
            <div class="review-modal-container" style="max-width: 600px; border-color: #10b981;">
                <div class="review-modal-header" style="background: rgba(16, 185, 129, 0.1);">
                    <h2>Nürburgring Nordschleife Simulation</h2>
                    <p>Engineer's Field Test: ${config.name || 'Prototype Build'}</p>
                </div>
                <div class="review-modal-content" style="padding: 1rem; text-align: center;">
                    <div id="track-map-container-sim" style="position: relative; width: 100%; aspect-ratio: 16/9; background: radial-gradient(circle, #064e3b 0%, #000 100%); border-radius: 12px; overflow: hidden; margin-bottom: 1.5rem; border: 1px solid #065f46;">
                        <img id="track-map-img" src="./assets/Nurburgring_map.png" 
                            style="width: 100%; height: 100%; object-fit: contain; opacity: 0.9; filter: drop-shadow(0 0 10px #10b981) brightness(1.2) contrast(1.1);"
                            onerror="this.style.display='none'; document.getElementById('map-fallback').style.display='flex';">
                        
                        <div id="map-fallback" style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center; flex-direction: column; color: #10b981;">
                            <svg width="200" height="150" viewBox="0 0 200 150" fill="none" stroke="currentColor" stroke-width="2" style="opacity: 0.4;">
                                <path d="M50,100 C20,80 10,40 40,20 C70,0 120,20 150,10 C180,0 190,40 180,80 C170,120 130,140 100,130 C70,120 80,120 50,100 Z" stroke-dasharray="4 2"/>
                            </svg>
                            <span style="font-size: 0.7rem; letter-spacing: 2px; margin-top: 10px; opacity: 0.6;">DIGITAL CIRCUIT TRACE ACTIVE</span>
                        </div>

                        <div id="sim-sector" style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.8); padding: 5px 15px; border-radius: 20px; font-size: 0.8rem; color: #10b981; border: 1px solid #10b981; z-index: 10;">SECTOR 1</div>
                        <div id="sim-timer" style="position: absolute; bottom: 15px; left: 50%; transform: translateX(-50%); font-family: 'Courier New', monospace; font-size: 2.2rem; font-weight: bold; color: white; text-shadow: 0 0 15px rgba(16, 185, 129, 0.8); z-index: 10;">0:00.000</div>
                    </div>
                    
                    <div style="width: 100%; height: 6px; background: #1e293b; border-radius: 3px; overflow: hidden; margin-bottom: 1rem;">
                        <div id="sim-progress" style="width: 0%; height: 100%; background: #10b981; transition: width 0.1s linear;"></div>
                    </div>
                    <p id="sim-status" style="color: #94a3b8; font-size: 0.9rem; min-height: 1.2rem;">Initializing car...</p>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const timerEl = modal.querySelector('#sim-timer');
        const progressEl = modal.querySelector('#sim-progress');
        const statusEl = modal.querySelector('#sim-status');
        const sectorEl = modal.querySelector('#sim-sector');

        const simDuration = 8000; // Fixed duration for simulation feel
        const startTime = performance.now();
        let eventTriggered = false;
        let adjustedLapSeconds = lapSeconds;

        const trackEvents = [
            { name: "Yellow Flag", impact: 5.5, msg: "⚠️ CAUTION: Yellow flag at Fuchsrohre! Lifting off..." },
            { name: "Perfect Line", impact: -2.8, msg: "🎯 MASTERFUL: Nailed the Karussell banking! Shaving time." },
            { name: "Traffic", impact: 4.2, msg: "🚗 TRAFFIC: Stuck behind a slower SUV at Brünnchen." },
            { name: "Sudden Drizzle", impact: 9.0, msg: "🌧️ WEATHER: Light rain at Hohe Acht! Grip levels dropping." },
            { name: "Drafting", impact: -1.9, msg: "💨 SLIPSTREAM: Catching a huge draft on the Döttinger Höhe!" }
        ];

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / simDuration, 1);
            
            // --- CHEAT CONSEQUENCE: EXPLOSION (SCALED) ---
            if (AppState.cheatsActive && AppState.cheats.unstablePhysics && progress > 0.3 && !this._exploded) {
                // Calculate Stress Factor based on "Intensity" of cheats
                const cheatCyls = config.engine.cylinders || 0;
                const cheatTurbos = config.engine.customTurbos || 0;
                const isTwin = config.engine.isTwincharged || false;
                
                // Stress scales with cylinders (above 16) and turbos
                let stressFactor = (cheatCyls / 16) + (cheatTurbos / 2);
                if (isTwin) stressFactor += 1.5;
                
                const explosionChance = 0.02 * stressFactor; // 2% base * stress factor
                
                if (Math.random() < explosionChance) {
                    this._exploded = true;
                    modal.remove();
                    return this.showResultModal('💥 ENGINE EXPLOSION', `
                        <div style="text-align: center; padding: 2rem;">
                            <div style="font-size: 5rem; margin-bottom: 1rem;">🔥</div>
                            <h2 style="color: #ef4444; margin-bottom: 1rem;">BLOCK SHATTERED</h2>
                            <p style="color: #cbd5e1; line-height: 1.6;">
                                The illegal ${config.engine.cylinders}-cylinder setup reached critical resonance. 
                                The block literally turned into shrapnel at 9,000 RPM.
                            </p>
                            <div style="margin-top: 2rem; padding: 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; color: #ef4444;">
                                <strong>RESULT: DNF (Did Not Finish)</strong><br>
                                "My tools! The whole block is gone! What were you thinking?" - Head Engineer
                            </div>
                        </div>
                    `);
                }
            }

            if (progress > 0.45 && !eventTriggered) {
                const event = trackEvents[Math.floor(Math.random() * trackEvents.length)];
                adjustedLapSeconds += event.impact;
                statusEl.innerHTML = `<span style="color: #fbbf24; font-weight: bold;">${event.msg}</span>`;
                eventTriggered = true;
            }

            const currentSeconds = progress * adjustedLapSeconds;
            const m = Math.floor(currentSeconds / 60);
            const s = (currentSeconds % 60).toFixed(3);
            timerEl.textContent = `${m}:${s.padStart(6, '0')}`;
            progressEl.style.width = (progress * 100) + '%';

            if (!eventTriggered || (eventTriggered && progress > 0.6)) {
                if (progress < 0.3) {
                    statusEl.textContent = 'Navigating Hatzenbach...';
                    sectorEl.textContent = 'SECTOR 1';
                } else if (progress < 0.6) {
                    statusEl.textContent = 'Pushing through the Karussell...';
                    sectorEl.textContent = 'SECTOR 2';
                } else if (progress < 0.9) {
                    statusEl.textContent = 'Full throttle on Döttinger Höhe!';
                    sectorEl.textContent = 'SECTOR 3';
                } else {
                    statusEl.textContent = 'Crossing the finish line!';
                }
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setTimeout(() => {
                    modal.remove();
                    const finalMinutes = Math.floor(adjustedLapSeconds / 60);
                    const finalRemSeconds = (adjustedLapSeconds % 60).toFixed(3);
                    const finalTimeStr = `${finalMinutes}:${finalRemSeconds.padStart(6, '0')}`;
                    this.showNurburgringResult(config, finalTimeStr, adjustedLapSeconds);
                }, 1000);
            }
        };

        requestAnimationFrame(animate);
    }

    static showNurburgringResult(config, timeStr, finalSeconds) {
        // Tampilkan peta di samping analisis utama di tab Dyno
        const trackMap = document.getElementById('track-map-container');
        if (trackMap) trackMap.style.display = 'block';

        const r = config.results;
        this.showResultModal('Head Engineer\'s Track Report', `
            <div style="text-align: center; padding: 1.5rem;">
                <div style="font-size: 3.5rem; font-weight: bold; color: #10b981; margin-bottom: 0.5rem; font-family: 'Courier New', monospace; text-shadow: 0 0 20px rgba(16,185,129,0.2);">${timeStr}</div>
                <p style="color: #94a3b8; margin-bottom: 2rem; letter-spacing: 1px; text-transform: uppercase;">Official Nordschleife Lap Time</p>
                
                <div style="text-align: left; background: rgba(16, 185, 129, 0.05); padding: 1.5rem; border-radius: 10px; border-left: 4px solid #10b981;">
                    <h4 style="margin: 0 0 12px 0; color: #10b981; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px;">Master Mechanic's Track Critique:</h4>
                    <p style="font-size: 0.95rem; line-height: 1.6; color: #e2e8f0; margin: 0; font-style: italic;">
                        "Alright, gather 'round. I've analyzed the telemetry from that ${timeStr} lap. 
                        ${finalSeconds < 420 ? 'That was absolute poetry on wheels. You\'ve built a monster.' : 'It was a solid run, but physics is a tough opponent.'} 
                        At these speeds, the ${config.exterior.aeroRear} is doing all the heavy lifting. I noticed the ${config.engine.material} block was handling the heat, but we were ${r.hp > 2000 ? 'borderline flying on the straights' : 'stable'}. 
                        If we want to shave off more time, we need to balance the ${r.downforce}kg of downforce against the drag. Now get back to work!"
                    </p>
                </div>
            </div>
        `);
    }

    static showResultModal(title, contentHTML) {
        if (window.ReviewSimulationUI) ReviewSimulationUI.injectStyles();
        
        const modal = document.createElement('div');
        modal.className = 'review-modal-overlay';
        modal.innerHTML = `
            <div class="review-modal-container" style="max-width: 550px;">
                <div class="review-modal-header" style="padding: 1.5rem 2rem;">
                    <h2 style="font-size: 1.2rem; letter-spacing: 1px;">${title}</h2>
                </div>
                <div class="review-modal-content" style="padding: 0 2rem 2rem 2rem;">
                    ${contentHTML}
                </div>
                <div class="review-modal-footer" style="padding: 1.5rem 2rem; background: rgba(0,0,0,0.2);">
                    <button class="btn-primary" style="width: 100%; background: #334155; color: #f8fafc; border: 1px solid #475569; padding: 12px; border-radius: 6px; font-weight: bold; cursor: pointer;" onclick="this.closest('.review-modal-overlay').remove()">RETURN TO GARAGE</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    static formatSimTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = (seconds % 60).toFixed(3);
        return `${m}:${s.padStart(6, '0')}`;
    }
}

window.TrackSimulation = TrackSimulation;
