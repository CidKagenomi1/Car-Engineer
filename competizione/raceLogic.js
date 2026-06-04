/**
 * FIA Scrutineering & Race Logic
 */

class RaceLogic {
    static init() {
        this.lastResults = [];
    }

    /**
     * FIA Technical Regulations (The Rulebook)
     */
    static getRegulations(discipline) {
        const regs = {
            wec: {
                name: 'LMGT3 Class',
                minHP: 480, maxHP: 580,
                minWeight: 1200, maxWeight: 1400,
                allowedLayouts: ['v', 'inline', 'flat', 'boxer'],
                allowedCylinders: [4, 6, 8, 10, 12],
                hybridAllowed: false
            },
            lemans: {
                name: 'Hypercar (LMDh/LMH)',
                minHP: 650, maxHP: 720,
                minWeight: 1030, maxWeight: 1100,
                allowedLayouts: ['v', 'flat', 'boxer'],
                allowedCylinders: [6, 8, 12],
                hybridAllowed: true
            },
            drag: {
                name: 'Unlimited Drag',
                minHP: 1, maxHP: 99999,
                minWeight: 1, maxWeight: 99999,
                hybridAllowed: true
            },
            megacar: {
                name: 'Megacar Unlimited',
                minHP: 1200, maxHP: 99999,
                minWeight: 800, maxWeight: 99999,
                hybridAllowed: true
            }
        };
        return regs[discipline];
    }

    /**
     * FIA Scrutineering (The Technical Delegate Check)
     */
    static scrutineerCar(discipline, car) {
        const regs = this.getRegulations(discipline);
        const r = car.config.results;
        const e = car.config.engine;
        
        let issues = [];

        // Power & Weight
        if (r.hp < regs.minHP) issues.push(`Underpowered: Min ${regs.minHP} HP required.`);
        if (r.hp > regs.maxHP) issues.push(`Overpowered: Max ${regs.maxHP} HP exceeded.`);
        if (r.weight < regs.minWeight) issues.push(`Underweight: Min ${regs.minWeight}kg required.`);
        if (r.weight > regs.maxWeight) issues.push(`Overweight: Max ${regs.maxWeight}kg exceeded.`);

        // Hybrid Check
        if (!regs.hybridAllowed && car.config.hybrid && car.config.hybrid.type !== 'none') {
            issues.push(`Hybrid systems are prohibited in this class.`);
        }

        // --- SEPARATED ENGINE CHECKS ---
        if (regs.allowedLayouts) {
            const layout = e.type.toLowerCase();
            if (!regs.allowedLayouts.includes(layout)) {
                issues.push(`Illegal Layout: ${layout.toUpperCase()} configuration is not allowed.`);
            }
        }

        if (regs.allowedCylinders) {
            const cyl = parseInt(e.cylinders);
            if (!regs.allowedCylinders.includes(cyl)) {
                issues.push(`Illegal Piston Count: ${cyl} cylinders is not homologated for this class.`);
            }
        }

        return {
            isEligible: issues.length === 0,
            issues: issues,
            className: regs.name
        };
    }

    static startQualifying(discipline, selectedIndices) {
        const playerCars = selectedIndices.map(idx => CarManager.getCarByIndex(idx));
        
        const eligiblePlayerEntries = playerCars.map(car => {
            const scrut = this.scrutineerCar(discipline, car);
            return {
                car,
                scrut,
                bopHP: car.config.results.hp,
                bopWeight: car.config.results.weight,
                ballast: 0
            };
        });

        const playerBop = eligiblePlayerEntries.filter(e => e.scrut.isEligible);
        
        if (playerBop.length === 0) {
            notify('FIA DISQUALIFICATION', 'All selected cars failed scrutineering!', 'error');
            return;
        }

        let aiOpponents = [];
        if (discipline === 'wec') aiOpponents = window.OPPONENTS_DB.lmgt3;
        else if (discipline === 'lemans') aiOpponents = window.OPPONENTS_DB.hypercar;
        else if (discipline === 'megacar') aiOpponents = window.OPPONENTS_DB.megacar;

        const aiBop = aiOpponents.map(ai => ({
            car: { name: ai.name, isAI: true, aiStats: ai },
            bopHP: ai.hp,
            bopWeight: ai.weight,
            ballast: 0,
            scrut: { isEligible: true }
        }));

        const allEntries = [...playerBop, ...aiBop];
        
        const content = document.getElementById('competizione-content');
        content.innerHTML = `
            <div class="qualifying-results">
                <h2 style="color: #f1f5f9; margin-bottom: 2rem; border-bottom: 2px solid #ef4444; padding-bottom: 1rem;">FIA OFFICIAL RESULTS: ${discipline.toUpperCase()}</h2>
                
                <div style="background: #0f172a; padding: 2rem; border-radius: 12px; border: 1px solid #1e293b;">
                    <table style="width: 100%; border-collapse: collapse; color: #f1f5f9; text-align: left;">
                        <thead>
                            <tr style="border-bottom: 1px solid #334155; color: #64748b; font-size: 0.8rem; text-transform: uppercase;">
                                <th style="padding: 10px;">POS</th>
                                <th style="padding: 10px;">CAR NAME</th>
                                <th style="padding: 10px;">FIA STATUS</th>
                                <th style="padding: 10px;">LAP TIME</th>
                                <th style="padding: 10px;">ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.simulateQualifying(discipline, allEntries)}
                        </tbody>
                    </table>
                </div>

                <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
                    <button class="btn-primary" style="background: #ef4444; padding: 15px 40px; font-weight: bold;" onclick="CompetizioneUI.show()">RETURN TO PADDOCK</button>
                </div>
            </div>
        `;
    }

    static simulateQualifying(discipline, entries) {
        this.lastResults = entries.map(b => {
            let stats, bopHP, bopWeight, engineDesc, techList = [];

            if (b.car.isAI) {
                stats = b.car.aiStats;
                bopHP = stats.hp;
                bopWeight = stats.weight;
                engineDesc = stats.engine;
                if (stats.tech) techList.push(stats.tech);
            } else {
                const c = b.car.config;
                stats = c.results;
                bopHP = b.bopHP;
                bopWeight = b.bopWeight;
                const displacement = (window.EngineCalculator ? EngineCalculator.calculateCC(c.engine) : 0) / 1000;
                engineDesc = `${displacement.toFixed(1)}L ${c.engine.type.toUpperCase()} ${c.engine.cylinders}cyl`;
                
                if (c.engine.fuelSystem === 'direct') techList.push('Direct Injection');
                if (c.engine.isTwincharged) techList.push('Twin-Charged');
                if (c.engine.vvt) techList.push('VVT');
                if (c.hybrid && c.hybrid.type !== 'none') techList.push(`${c.hybrid.type.toUpperCase()} Hybrid`);
            }

            // --- NEW BALANCED PHYSICS ENGINE ---
            // Realistic Base Times (Seconds)
            let baseSeconds = 600; // 10 minute base for GT
            if (discipline === 'lemans') baseSeconds = 300; // 5 minute base for Le Mans Prototype
            if (discipline === 'drag') baseSeconds = 20; 

            // Diminishing Returns for Power (HP impact decreases as it gets higher)
            // Using Log10 to prevent 5000hp from breaking physics
            const powerFactor = Math.log10(bopHP) * 55; 
            
            // Weight Penalty (Linear)
            const weightPenalty = (bopWeight / 100) * 6;

            // Handling Benefit (Critical for corners)
            const handlingBenefit = (stats.handling * 1.2);
            
            let lapTime = baseSeconds - powerFactor + weightPenalty - handlingBenefit;

            // --- SANITY CHECK ---
            // Real-world Le Mans Pole is around 3:15 (195s)
            // Real-world GT3 is around 3:50 (230s)
            let minTime = 185; // Le Mans record territory
            if (discipline === 'wec') minTime = 220;
            if (discipline === 'drag') minTime = 3.5; 
            if (discipline === 'megacar') minTime = 160;

            if (lapTime < minTime) lapTime = minTime + (Math.random() * 3);

            return { ...b, lapTime, engineDesc, techList };
        });

        this.lastResults.sort((a, b) => a.lapTime - b.lapTime);
        const poleTime = this.lastResults[0].lapTime;

        return this.lastResults.map((r, i) => {
            const gap = i === 0 ? '--' : `+${(r.lapTime - poleTime).toFixed(3)}s`;
            const statusLabel = r.car.isAI ? 'PRO' : 'ELIGIBLE';
            const statusColor = r.car.isAI ? '#64748b' : '#10b981';

            return `
                <tr style="border-bottom: 1px solid #1e293b; background: ${r.car.isAI ? 'transparent' : 'rgba(16, 185, 129, 0.05)'};">
                    <td style="padding: 15px; font-weight: bold; color: ${i === 0 ? '#fbbf24' : '#94a3b8'};">P${i + 1}</td>
                    <td style="padding: 15px;">
                        <div style="font-weight: bold;">${r.car.name}</div>
                        <div style="font-size: 0.7rem; color: #475569;">${r.engineDesc}</div>
                    </td>
                    <td style="padding: 15px; font-size: 0.7rem; font-weight: bold; color: ${statusColor};">${statusLabel}</td>
                    <td style="padding: 15px; font-family: monospace; font-size: 1.1rem;">${this.formatTime(r.lapTime)}</td>
                    <td style="padding: 15px;">
                        ${r.car.isAI ? `<span style="color: #64748b;">${gap}</span>` : `
                            <button class="btn-primary" style="background: #10b981; font-size: 0.65rem; padding: 5px 10px;" 
                                onclick="RaceLogic.startRace('${discipline}', ${i})">
                                SELECT FOR RACE ⮕
                            </button>
                        `}
                    </td>
                </tr>
            `;
        }).join('');
    }

    static startRace(discipline, resultIndex) {
        const playerEntry = this.lastResults[resultIndex];
        const content = document.getElementById('competizione-content');
        
        content.innerHTML = `
            <div style="text-align: center; padding: 5rem;">
                <h1 style="color: #ef4444; letter-spacing: 5px; font-size: 3rem;">RACE START</h1>
                <p style="color: #94a3b8; margin-bottom: 3rem;">${discipline.toUpperCase()} CHAMPIONSHIP</p>
                
                <div style="background: #161e31; padding: 2rem; border-radius: 12px; border: 1px solid #1e293b; max-width: 600px; margin: 0 auto; text-align: left;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #3b82f6;">${playerEntry.car.name}</div>
                    <div style="color: #64748b; font-size: 0.9rem;">${playerEntry.engineDesc}</div>
                    <div style="margin-top: 1rem; color: #fbbf24; font-weight: bold;">QUALIFYING POS: P${resultIndex + 1}</div>
                </div>

                <button class="btn-primary" style="margin-top: 3rem; background: #ef4444; padding: 20px 60px; font-size: 1.2rem; font-weight: bold;" 
                    onclick="RaceLogic.runRaceSimulation('${discipline}', ${resultIndex})">
                    GO GO GO! 🚦
                </button>
            </div>
        `;
    }

    static runRaceSimulation(discipline, resultIndex) {
        const playerEntry = this.lastResults[resultIndex];
        notify('RACE IN PROGRESS', 'Green Flag! Full throttle...', 'info');
        
        setTimeout(() => {
            const content = document.getElementById('competizione-content');
            content.innerHTML = `
                <div class="race-final" style="text-align: center;">
                    <h2 style="color: #fbbf24; font-size: 2.5rem; margin-bottom: 2rem;">RACE FINISHED</h2>
                    <div style="font-size: 5rem; margin-bottom: 1rem;">🏆</div>
                    <h3 style="color: #f1f5f9;">WINNER: ${playerEntry.car.name}</h3>
                    <p style="color: #64748b; max-width: 500px; margin: 1rem auto;">Victory in ${discipline.toUpperCase()}! Your engineering has conquered the field.</p>
                    <button class="btn-primary" style="margin-top: 3rem; background: #334155;" onclick="CompetizioneUI.show()">RETURN TO PADDOCK</button>
                </div>
            `;
        }, 3000);
    }

    static formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return "0:00.000";
        const m = Math.floor(seconds / 60);
        const s = (seconds % 60).toFixed(3);
        return `${m}:${s.padStart(6, '0')}`;
    }
}

RaceLogic.init();
window.RaceLogic = RaceLogic;
