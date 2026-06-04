/**
 * Dyno Simulation Physics
 */

class DynoSimulation {
    static calculatePerformanceCurve(config) {
        const hpPoints = [];
        const torquePoints = [];
        const maxRPM = config.engine.redline;
        
        for (let rpm = 1000; rpm <= maxRPM; rpm += 100) {
            const perf = this.calculateInstantaneousPerformance(rpm, config);
            hpPoints.push({ x: rpm, y: perf.hp });
            torquePoints.push({ x: rpm, y: perf.torque });
        }
        
        return { hpPoints, torquePoints, maxRPM };
    }

    static calculateInstantaneousPerformance(rpm, config) {
        const e = config.engine;
        const h = config.hybrid;

        // 1. ICE Torque Curve
        let baseTorque = (config.results.cc * 0.1); 
        
        let peakRpm = 4500;
        let powerBandWidth = 10000000;
        
        if (e.type !== 'wankel') {
            // Bore/Stroke ratio affects where it makes power
            if (e.stroke > 0) {
                const ratio = e.bore / e.stroke;
                if (ratio > 1.1) peakRpm += 1200; // Overbore revs higher
                else if (ratio < 0.9) peakRpm -= 500; // Undersquare peaks lower
            }
            
            // Valvetrain affects peak RPM
            if (e.camshaft === 'dohc') peakRpm += 1000;
            if (e.valves > 2) peakRpm += (e.valves - 2) * 300;
            
            // VVT widens the power band
            if (e.vvt) powerBandWidth = 25000000;
        } else {
            peakRpm = 6500;
            if (e.wankelPorting === 'bridge') peakRpm = 7500;
            if (e.wankelPorting === 'peripheral') peakRpm = 9000;
            powerBandWidth = 25000000;
        }
        
        let rpmEfficiency = Math.exp(-Math.pow(rpm - peakRpm, 2) / powerBandWidth);

        // Turbo Boost Logic
        let boost = 1.0;
        if (e.aspiration.includes('turbo')) {
            let threshold = 3000;
            if (e.aspiration === 'turbo-twin') threshold = 2500;
            if (e.aspiration === 'turbo-quad') threshold = 4000;

            if (rpm > threshold) {
                let turboMax = 1.6;
                if (e.aspiration === 'turbo-twin') turboMax = 2.0;
                if (e.aspiration === 'turbo-quad') turboMax = 3.0;
                
                boost = 1.0 + (turboMax - 1.0) * (1 - Math.exp(-(rpm - threshold) / 1000));
            }
        } else if (e.aspiration.includes('supercharger')) {
            boost = 1.2 + (rpm / 10000); 
        }

        let valvetrainMult = 1.0;
        if (e.type === 'wankel') {
            if (e.wankelPorting === 'street') valvetrainMult = 1.2;
            else if (e.wankelPorting === 'bridge') valvetrainMult = 1.5;
            else if (e.wankelPorting === 'peripheral') valvetrainMult = 1.8;
        } else {
            if (e.camshaft === 'ohv') valvetrainMult = 0.8;
            if (e.camshaft === 'dohc') valvetrainMult = 1.1;
            if (e.valves > 2) valvetrainMult += (e.valves - 2) * 0.05;
            if (e.vvt) valvetrainMult *= 1.1;
        }

        let exhaustMult = 1.0;
        if (e.exhaustHeader === 'cast') exhaustMult *= 0.95;
        if (e.exhaustHeader === 'long-tube') exhaustMult *= 1.05;
        if (e.exhaustHeader === 'tubular') exhaustMult *= 1.08;
        if (e.exhaustLayout === 'single') exhaustMult *= 0.95;
        if (e.exhaustLayout === 'true-dual') exhaustMult *= 1.03;
        if (e.exhaustCat === 'oem') exhaustMult *= 0.95;
        if (e.exhaustCat === 'catless') exhaustMult *= 1.05;

        let iceTorque = baseTorque * rpmEfficiency * boost * valvetrainMult * exhaustMult;
        
        // 2. Hybrid Torque
        let electricTorque = 0;
        if (h.type !== 'none') {
            // Fade out linearly until 6000 RPM
            electricTorque = (h.powerKW * 2.0) * Math.max(0, (1 - rpm / 6000));
            
            if (h.topology === 'axial') electricTorque *= 1.1;
            else if (h.topology === 'transverse') electricTorque *= 1.3;

            if (h.core === 'im') electricTorque *= 0.9;
        }

        let totalTorque = Math.max(0, iceTorque + electricTorque);
        let totalHP = (totalTorque * rpm) / 5252;

        return { hp: totalHP, torque: totalTorque };
    }
}

window.DynoSimulation = DynoSimulation;
