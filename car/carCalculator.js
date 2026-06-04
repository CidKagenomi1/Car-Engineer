/**
 * Main Car Specs Calculator
 */

class CarCalculator {
    static calculateAll(config) {
        const e = config.engine;
        const h = config.hybrid;
        const ex = config.exterior;
        const u = config.undercarriage;

        // 1. Engine
        config.results.cc = EngineCalculator.calculateCC(e);
        const enginePerf = EngineCalculator.calculateEnginePerformance(e, h, config.results.cc);
        
        // Track real-time estimates
        config.results.estHP = enginePerf.totalHP;
        config.results.estTorque = enginePerf.totalTorque;

        // Verify if the current engine/hybrid config has been dyno-tested
        const currentPowerConfig = JSON.stringify({
            engine: {
                type: e.type,
                cylinders: e.cylinders,
                bore: e.bore,
                stroke: e.stroke,
                camshaft: e.camshaft,
                valves: e.valves,
                vvt: e.vvt,
                material: e.material,
                aspiration: e.aspiration,
                fuelSystem: e.fuelSystem,
                wankelPorting: e.wankelPorting,
                exhaustHeader: e.exhaustHeader,
                exhaustLayout: e.exhaustLayout,
                exhaustCat: e.exhaustCat,
                customTurbos: e.customTurbos,
                isTwincharged: e.isTwincharged,
                redline: e.redline
            },
            hybrid: h
        });

        const isDynoed = (window.AppState && window.AppState.lastDynoedConfig === currentPowerConfig);

        if (!isDynoed) {
            config.results.hp = 0;
            config.results.torque = 0;
        }

        // 2. Weight, Handling, Safety, Aero
        let baseWeight = (e.type === 'none') ? 700 : 800; // EVs are slightly lighter at base (no transmission tunnel/fuel tank)
        let engineWeight = (e.type === 'none') ? 0 : (e.cylinders * AppState.materialWeights[e.material]);
        
        let weight = baseWeight + engineWeight;
        if (e.type !== 'none' && e.aspiration !== 'na') weight += 20; 
        if (h.type !== 'none') {
            // Advanced Battery Weight Physics
            let batteryWeight = h.powerKW * 2.2; // 2.2kg per kW for Li-ion
            if (h.battery === 'lfp') batteryWeight *= 1.35; // LFP is dense and heavy
            if (h.battery === 'solid-state') batteryWeight *= 0.65; // Solid State is lightweight
            weight += batteryWeight;
            
            // Electric Motors Weight
            const motorCount = h.motor === 'single' ? 1 : (h.motor === 'dual' ? 2 : 3);
            weight += (motorCount * 45); 
        }
        let safety = 50;
        let downforce = 0;
        let drag = 0.30; 
        let handling = 50; 
        let comfort = 50;

        // Chassis & Body
        if (ex.chassis === 'ladder') { weight += 250; handling -= 15; safety += 10; comfort -= 5; }
        else if (ex.chassis === 'unibody') { weight += 100; }
        else if (ex.chassis === 'spaceframe') { weight -= 50; handling += 15; safety -= 15; comfort -= 20; }
        else if (ex.chassis === 'monocoque') { weight -= 100; handling += 25; safety += 25; comfort += 5; }

        if (ex.body === 'steel') { weight += 150; safety += 10; }
        else if (ex.body === 'aluminum') { weight += 50; }
        else if (ex.body === 'fiberglass') { weight -= 50; safety -= 15; }
        else if (ex.body === 'carbon') { weight -= 100; safety += 15; }

        // Aero
        if (ex.aeroFront === 'splitter') { downforce += 20; drag += 0.02; handling += 2; }
        else if (ex.aeroFront === 'canards') { downforce += 45; drag += 0.05; handling += 5; }
        
        if (ex.aeroRear === 'ducktail') { downforce += 30; drag += 0.03; handling += 3; }
        else if (ex.aeroRear === 'gt-wing') { downforce += 120; drag += 0.12; handling += 12; weight += 15; }
        else if (ex.aeroRear === 'active') { downforce += 100; drag += 0.01; handling += 10; weight += 20; }

        if (ex.aeroUnder === 'flat') { downforce += 40; drag -= 0.02; handling += 5; }
        else if (ex.aeroUnder === 'diffuser') { downforce += 90; drag -= 0.04; handling += 10; }
        else if (ex.aeroUnder === 'vacuum') { downforce += 250; drag += 0.01; handling += 25; weight += 40; config.results.hp -= 15; }

        // Undercarriage
        if (u.transmission === 'at') { weight += 50; comfort += 10; handling -= 5; }
        else if (u.transmission === 'dct') { weight += 45; handling += 10; comfort -= 5; }
        else if (u.transmission === 'cvt') { weight += 40; comfort += 15; handling -= 10; }
        else if (u.transmission === 'mt') { weight += 30; handling += 5; }

        if (u.drive === 'awd') { weight += 60; handling += 15; }
        else if (u.drive === 'rwd') { weight += 20; handling += 10; }
        else if (u.drive === 'fwd') { handling -= 5; }

        if (u.damper === 'monotube') { handling += 12; comfort -= 15; weight += 5; }
        else { comfort += 10; handling -= 5; }
        if (u.adaptive) { comfort += 15; handling += 10; weight += 10; }
        if (u.progressive) { comfort += 5; handling += 5; }
        if (u.polyurethane) { handling += 8; comfort -= 12; }

        if (u.steering === 'manual') { handling += 15; comfort -= 20; weight -= 15; }
        else if (u.steering === 'hps') { handling += 10; comfort += 5; weight += 15; }
        else if (u.steering === 'ehps') { handling += 8; comfort += 8; weight += 10; }
        else if (u.steering === 'eps') { handling += 5; comfort += 15; weight += 5; }
        else if (u.steering === 'steer-by-wire') { handling -= 5; comfort += 20; weight -= 5; }

        if (u.vgrs) { handling += 5; comfort += 5; weight += 5; }
        if (u.steer4ws) { handling += 15; weight += 25; }

        if (u.brakes === 'drum') { handling -= 15; comfort -= 5; weight -= 10; safety -= 15; }
        else if (u.brakes === 'disc') { handling += 5; comfort += 5; }
        else if (u.brakes === 'ventilated') { handling += 10; weight += 5; safety += 5; }
        else if (u.brakes === 'drilled-slotted') { handling += 15; comfort -= 5; weight += 5; safety += 8; }
        else if (u.brakes === 'carbon-ceramic') { handling += 25; comfort -= 10; weight -= 15; safety += 15; }

        if (u.abs) { handling += 5; comfort += 5; weight += 5; safety += 15; }
        if (u.regen) { weight += 15; handling -= 2; }
        if (u.aeb) { weight += 5; safety += 20; }

        config.results.weight = Math.max(500, Math.round(weight));
        config.results.handling = Math.max(0, Math.round(handling));
        config.results.comfort = Math.max(0, Math.round(comfort));
        config.results.safety = Math.max(0, Math.round(safety));
        config.results.downforce = Math.round(downforce);
        config.results.drag = drag;

        // Reliability Calculation
        let rel = 90; // Base reliability
        
        // Material influence
        if (e.material === 'cast-iron') rel += 10;
        else if (e.material === 'cast-aluminum') rel += 5;
        else if (e.material === 'billet-aluminum') rel -= 10;
        else if (e.material === 'magnesium') rel -= 20;

        // RPM influence (High revs = higher stress)
        if (e.redline > 9000) rel -= 25;
        else if (e.redline > 8000) rel -= 15;
        else if (e.redline > 7000) rel -= 5;

        // Cylinder count (Complexity)
        const cylinders = parseInt(e.cylinders) || 0;
        rel -= (cylinders * 1.5);

        // Valvetrain influence (Complexity)
        if (e.camshaft === 'ohv') rel += 8;
        else if (e.camshaft === 'dohc') rel -= 5;
        
        if (e.valves <= 2) rel += 5;
        else if (e.valves >= 5) rel -= 10;

        // Exhaust influence (Better flow = Cooler engine)
        if (e.exhaustHeader === 'tubular') rel += 5;
        else if (e.exhaustHeader === 'cast') rel -= 5;
        
        if (e.exhaustCat === 'catless') rel += 7;
        else if (e.exhaustCat === 'oem') rel -= 3;

        // Aspiration influence
        if (e.aspiration === 'turbo-single') rel -= 15;
        else if (e.aspiration === 'turbo-twin') rel -= 25;
        else if (e.aspiration === 'turbo-quad') rel -= 40;
        else if (e.aspiration.includes('supercharger')) rel -= 10;

        config.results.reliability = Math.max(0, Math.min(100, Math.round(rel)));
        
        // --- ILLEGAL OVERRIDES (CHEATS) ---
        if (AppState.cheatsActive) {
            const cheatCyls = parseInt(document.getElementById('cheat-cylinders').value) || e.cylinders;
            const cheatDrag = parseFloat(document.getElementById('cheat-drag').value) || drag;
            const cheatDownforce = parseInt(document.getElementById('cheat-downforce').value) || downforce;
            const cheatTurbos = parseInt(document.getElementById('cheat-turbos').value) || 0;
            const cheatTwin = document.getElementById('cheat-twincharge').checked;
            const isUnstable = document.getElementById('cheat-unstable').checked;

            // Apply overrides
            config.engine.cylinders = cheatCyls;
            config.engine.customTurbos = cheatTurbos;
            config.engine.isTwincharged = cheatTwin;
            config.results.drag = cheatDrag;
            config.results.downforce = cheatDownforce;
            
            // Re-calculate HP with cheated values
            const enginePerf = EngineCalculator.calculateEnginePerformance(config.engine, config.hybrid, config.results.cc);
            config.results.estHP = enginePerf.totalHP;
            config.results.estTorque = enginePerf.totalTorque;

            // Track cheat metadata
            AppState.cheats.unstablePhysics = isUnstable;
        }

        return config.results;
    }
}

window.CarCalculator = CarCalculator;
