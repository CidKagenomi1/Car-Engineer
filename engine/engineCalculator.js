/**
 * Engine Performance Calculations
 */

class EngineCalculator {
    static calculateCC(engine) {
        if (!engine.type || engine.type === 'none' || engine.cylinders <= 0) {
            return 0;
        }
        if (engine.type === 'wankel') {
            return engine.cylinders * 654;
        } else {
            const radius = engine.bore / 2;
            const volumePerCyl = Math.PI * Math.pow(radius, 2) * engine.stroke;
            return Math.round((volumePerCyl * engine.cylinders) / 1000);
        }
    }

    static calculateEnginePerformance(engine, hybrid, cc) {
        if (!engine.type || engine.cylinders <= 0) {
            return { iceHP: 0, iceTorque: 0, electricHP: 0, electricTorque: 0, totalHP: 0, totalTorque: 0 };
        }

        let powerDensity = 0.05; 
        let valvetrainMult = 1.0;
        
        if (engine.type === 'wankel') {
            if (engine.wankelPorting === 'street') valvetrainMult = 1.2;
            else if (engine.wankelPorting === 'bridge') valvetrainMult = 1.5;
            else if (engine.wankelPorting === 'peripheral') valvetrainMult = 1.8;
        } else if (engine.type === 'radial') {
            valvetrainMult = 1.05;
            powerDensity = 0.04; // Lower rev efficiency, higher low-end grunt
        } else {
            if (engine.camshaft === 'ohv') valvetrainMult = 0.8;
            if (engine.camshaft === 'dohc') valvetrainMult = 1.1;
            if (engine.valves > 2) valvetrainMult += (engine.valves - 2) * 0.05;
            if (engine.vvt) valvetrainMult *= 1.1;
        }

        let aspirationMult = 1.0;
        
        // --- ILLEGAL INDUCTION ---
        if (engine.customTurbos > 0) {
            aspirationMult = 1.0 + (engine.customTurbos * 0.8); // +80% per turbo
        } else {
            if (engine.aspiration === 'turbo-single') aspirationMult = 1.6;
            if (engine.aspiration === 'turbo-twin') aspirationMult = 2.0;
            if (engine.aspiration === 'turbo-quad') aspirationMult = 2.8;
            if (engine.aspiration.includes('supercharger')) aspirationMult = 1.5;
        }

        // Twin-charging Bonus
        if (engine.isTwincharged) {
            aspirationMult *= 1.4; // 40% boost for combining SC + Turbo
        }

        let exhaustMult = 1.0;
        if (engine.exhaustHeader === 'cast') exhaustMult *= 0.95;
        if (engine.exhaustHeader === 'long-tube') exhaustMult *= 1.05;
        if (engine.exhaustHeader === 'tubular') exhaustMult *= 1.08;
        if (engine.exhaustLayout === 'single') exhaustMult *= 0.95;
        if (engine.exhaustLayout === 'true-dual') exhaustMult *= 1.03;
        if (engine.exhaustCat === 'oem') exhaustMult *= 0.95;
        if (engine.exhaustCat === 'catless') exhaustMult *= 1.05;
        
        // --- FUEL SYSTEM IMPACT ---
        let fuelSystemMult = 1.0;
        if (engine.fuelSystem === 'carburetor') fuelSystemMult = 0.85;
        if (engine.fuelSystem === 'mpfi') fuelSystemMult = 1.0;
        if (engine.fuelSystem === 'direct') {
            fuelSystemMult = 1.07; // +7% Power benefit
        }

        let torqueBase = (engine.type === 'radial') ? 0.15 : 0.1;
        let iceHP = (cc * powerDensity) * valvetrainMult * aspirationMult * exhaustMult * fuelSystemMult;
        let iceTorque = (cc * torqueBase) * aspirationMult * exhaustMult * (engine.fuelSystem === 'direct' ? 1.05 : fuelSystemMult);

        let electricHP = hybrid.powerKW * 1.34;
        let electricTorque = hybrid.powerKW * 1.8; 
        
        if (hybrid.topology === 'axial') {
            electricHP *= 1.05; 
            electricTorque *= 1.1;
        } else if (hybrid.topology === 'transverse') {
            electricHP *= 0.95;
            electricTorque *= 1.3;
        }

        if (hybrid.core === 'im') {
            electricTorque *= 0.9;
        } else if (hybrid.core === 'srm') {
            electricHP *= 1.05;
        }

        return {
            iceHP,
            iceTorque,
            electricHP,
            electricTorque,
            totalHP: Math.round(iceHP + electricHP),
            totalTorque: Math.round(iceTorque + electricTorque)
        };
    }
}

window.EngineCalculator = EngineCalculator;
