/**
 * Main Application Entry Point
 */

function init() {
    safeExecute(() => {
        // 1. Initialize UI components
        EngineUI.init();
        CarResults.init();
        DynoRenderer.init();
        DynoVisualization.init();
        EngineVisualizer.init();
        TabManager.init();
        ButtonHandlers.init();

        // 2. Setup Input Listeners (Binding UI to AppState)
        setupAllInputListeners();

        // 3. Setup Save System events
        setupSaveSystem();

        // 4. Initial calculation
        calculateSpecs();

        // 5. Canvas resize
        window.addEventListener('resize', () => DynoRenderer.resize());

        console.log('Car Engineer Simulation Modularized Successfully');
    }, 'System Initialization');
}

function calculateSpecs() {
    const results = CarCalculator.calculateAll(AppState.config);
    SidebarUI.update(results, AppState.config);
    // Manual render call removed: EngineAnimation now handles the loop at 60fps
}

// ========================================
// SAVE SYSTEM EVENT WIRING
// ========================================

function setupSaveSystem() {
    window.addEventListener('saveCarConfirmed', (e) => {
        safeExecute(() => {
            const carData = e.detail;
            CarManager.saveCar(carData.name, carData.config);
        }, 'Save Confirmation');
    });

    window.addEventListener('resetBuilder', () => {
        safeExecute(() => {
            if (confirm('Are you sure you want to reset the current build?')) {
                location.reload();
            }
        }, 'Reset Builder');
    });

    window.addEventListener('backToMenu', () => {
        safeExecute(() => {
            const app = document.getElementById('app-container');
            const menu = document.getElementById('main-menu');
            if (app && menu) {
                app.style.display = 'none';
                menu.style.display = 'flex';
            }
        }, 'Navigation');
    });

    // LOAD CAR CONFIRMATION
    window.addEventListener('loadCarConfirmed', (e) => {
        safeExecute(() => {
            // MERGE into existing object to maintain references if possible, 
            // OR ensure listeners use the direct global reference.
            // For safety, we replace and then ensure listeners are updated.
            AppState.config = JSON.parse(JSON.stringify(e.detail));
            
            // Re-establish dyno state for loaded cars
            if (AppState.config.results && AppState.config.results.hp > 0) {
                const ec = AppState.config.engine;
                AppState.lastDynoedConfig = JSON.stringify({
                    engine: {
                        type: ec.type,
                        cylinders: ec.cylinders,
                        bore: ec.bore,
                        stroke: ec.stroke,
                        camshaft: ec.camshaft,
                        valves: ec.valves,
                        vvt: ec.vvt,
                        material: ec.material,
                        aspiration: ec.aspiration,
                        fuelSystem: ec.fuelSystem,
                        wankelPorting: ec.wankelPorting,
                        exhaustHeader: ec.exhaustHeader,
                        exhaustLayout: ec.exhaustLayout,
                        exhaustCat: ec.exhaustCat,
                        customTurbos: ec.customTurbos,
                        isTwincharged: ec.isTwincharged,
                        redline: ec.redline
                    },
                    hybrid: AppState.config.hybrid
                });
            } else {
                AppState.lastDynoedConfig = null;
            }
            
            syncUIFromConfig();
            calculateSpecs();
            console.log('Car Loaded Successfully');
        }, 'Load Car');
    });
}

function syncUIFromConfig() {
    const cfg = AppState.config;
    const e = cfg.engine;
    const h = cfg.hybrid;
    const ex = cfg.exterior;
    const u = cfg.undercarriage;

    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && val !== undefined) {
            if (el.type === 'checkbox') el.checked = !!val;
            else el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }
    };

    // Engine Sync
    setVal('engine-type', e.type);
    EngineUI.updateCylinderOptions(cfg);
    setVal('cylinder-count', e.cylinders);
    setVal('redline-input', e.redline);
    setVal('bore', e.bore);
    setVal('stroke', e.stroke);
    setVal('camshaft-type', e.camshaft);
    setVal('valve-count', e.valves);
    setVal('has-vvt', e.vvt);
    setVal('block-material', e.material);
    setVal('fuel-system', e.fuelSystem);
    setVal('aspiration', e.aspiration);
    setVal('exhaust-header', e.exhaustHeader);
    setVal('exhaust-layout', e.exhaustLayout);
    setVal('exhaust-cat', e.exhaustCat);

    // Hybrid Sync
    setVal('hybrid-type', h.type);
    setVal('hybrid-motor', h.motor);
    setVal('hybrid-topology', h.topology);
    setVal('hybrid-core', h.core);
    setVal('hybrid-battery', h.battery);
    setVal('hybrid-power', h.powerKW);

    // Undercarriage Sync
    setVal('drive-type', u.drive);
    setVal('transmission', u.transmission);
    setVal('gear-count', u.gears);
    setVal('damper-type', u.damper);
    setVal('susp-adaptive', u.adaptive);
    setVal('susp-progressive', u.progressive);
    setVal('susp-polyurethane', u.polyurethane);
    setVal('steering-type', u.steering);
    setVal('steer-vgrs', u.vgrs);
    setVal('steer-4ws', u.steer4ws);
    setVal('brake-type', u.brakes);
    setVal('brake-abs', u.abs);
    setVal('brake-regen', u.regen);
    setVal('brake-aeb', u.aeb);

    // Exterior Sync
    setVal('chassis-type', ex.chassis);
    setVal('body-material', ex.body);
    setVal('aero-front', ex.aeroFront);
    setVal('aero-rear', ex.aeroRear);
    setVal('aero-under', ex.aeroUnder);
}

function setupAllInputListeners() {
    // CRITICAL FIX: Always access AppState.config directly inside listeners 
    // to ensure they point to the correct object after loading.

    const getCfg = () => AppState.config;

    // --- ENGINE ---
    const rpmSlider = document.getElementById('visualizer-rpm-slider');
    const rpmDisplay = document.getElementById('manual-rpm-display');
    
    if (rpmSlider) {
        rpmSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            window.AppState.rpm = val;
            if (rpmDisplay) rpmDisplay.textContent = `${val} RPM`;
        });
    }

    document.getElementById('engine-type').addEventListener('change', (e) => {
        getCfg().engine.type = e.target.value;
        EngineUI.updateCylinderOptions(getCfg());
        calculateSpecs();
    });

    document.getElementById('cylinder-count').addEventListener('change', (e) => {
        getCfg().engine.cylinders = parseInt(e.target.value);
        calculateSpecs();
    });

    document.getElementById('redline-input').addEventListener('input', (e) => {
        getCfg().engine.redline = parseInt(e.target.value) || 2000;
        calculateSpecs();
    });

    document.getElementById('bore').addEventListener('input', (e) => {
        getCfg().engine.bore = parseFloat(e.target.value) || 0;
        calculateSpecs();
    });
    document.getElementById('stroke').addEventListener('input', (e) => {
        getCfg().engine.stroke = parseFloat(e.target.value) || 0;
        calculateSpecs();
    });

    document.getElementById('camshaft-type').addEventListener('change', (e) => {
        getCfg().engine.camshaft = e.target.value;
        calculateSpecs();
    });
    document.getElementById('valve-count').addEventListener('change', (e) => {
        getCfg().engine.valves = parseInt(e.target.value);
        calculateSpecs();
    });
    document.getElementById('has-vvt').addEventListener('change', (e) => {
        getCfg().engine.vvt = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('block-material').addEventListener('change', (e) => {
        getCfg().engine.material = e.target.value;
        calculateSpecs();
    });
    document.getElementById('fuel-system').addEventListener('change', (e) => {
        getCfg().engine.fuelSystem = e.target.value;
        calculateSpecs();
    });
    document.getElementById('aspiration').addEventListener('change', (e) => {
        getCfg().engine.aspiration = e.target.value;
        calculateSpecs();
    });
    document.getElementById('exhaust-header').addEventListener('change', (e) => {
        getCfg().engine.exhaustHeader = e.target.value;
        calculateSpecs();
    });
    document.getElementById('exhaust-layout').addEventListener('change', (e) => {
        getCfg().engine.exhaustLayout = e.target.value;
        calculateSpecs();
    });
    document.getElementById('exhaust-cat').addEventListener('change', (e) => {
        getCfg().engine.exhaustCat = e.target.value;
        calculateSpecs();
    });

    // --- HYBRID ---
    document.getElementById('hybrid-type').addEventListener('change', (e) => {
        getCfg().hybrid.type = e.target.value;
        calculateSpecs();
    });
    document.getElementById('hybrid-motor').addEventListener('change', (e) => {
        getCfg().hybrid.motor = e.target.value;
        calculateSpecs();
    });
    document.getElementById('hybrid-topology').addEventListener('change', (e) => {
        getCfg().hybrid.topology = e.target.value;
        calculateSpecs();
    });
    document.getElementById('hybrid-core').addEventListener('change', (e) => {
        getCfg().hybrid.core = e.target.value;
        calculateSpecs();
    });
    document.getElementById('hybrid-battery').addEventListener('change', (e) => {
        getCfg().hybrid.battery = e.target.value;
        calculateSpecs();
    });
    document.getElementById('hybrid-power').addEventListener('input', (e) => {
        getCfg().hybrid.powerKW = parseFloat(e.target.value) || 0;
        calculateSpecs();
    });

    // --- UNDERCARRIAGE ---
    document.getElementById('drive-type').addEventListener('change', (e) => {
        getCfg().undercarriage.drive = e.target.value;
        calculateSpecs();
    });
    document.getElementById('transmission').addEventListener('change', (e) => {
        getCfg().undercarriage.transmission = e.target.value;
        calculateSpecs();
    });
    document.getElementById('gear-count').addEventListener('input', (e) => {
        getCfg().undercarriage.gears = parseInt(e.target.value) || 1;
        calculateSpecs();
    });
    document.getElementById('damper-type').addEventListener('change', (e) => {
        getCfg().undercarriage.damper = e.target.value;
        calculateSpecs();
    });
    document.getElementById('susp-adaptive').addEventListener('change', (e) => {
        getCfg().undercarriage.adaptive = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('susp-progressive').addEventListener('change', (e) => {
        getCfg().undercarriage.progressive = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('susp-polyurethane').addEventListener('change', (e) => {
        getCfg().undercarriage.polyurethane = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('steering-type').addEventListener('change', (e) => {
        getCfg().undercarriage.steering = e.target.value;
        calculateSpecs();
    });
    document.getElementById('steer-vgrs').addEventListener('change', (e) => {
        getCfg().undercarriage.vgrs = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('steer-4ws').addEventListener('change', (e) => {
        getCfg().undercarriage.steer4ws = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('brake-type').addEventListener('change', (e) => {
        getCfg().undercarriage.brakes = e.target.value;
        calculateSpecs();
    });
    document.getElementById('brake-abs').addEventListener('change', (e) => {
        getCfg().undercarriage.abs = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('brake-regen').addEventListener('change', (e) => {
        getCfg().undercarriage.regen = e.target.checked;
        calculateSpecs();
    });
    document.getElementById('brake-aeb').addEventListener('change', (e) => {
        getCfg().undercarriage.aeb = e.target.checked;
        calculateSpecs();
    });

    // --- EXTERIOR ---
    document.getElementById('chassis-type').addEventListener('change', (e) => {
        getCfg().exterior.chassis = e.target.value;
        calculateSpecs();
    });
    document.getElementById('body-material').addEventListener('change', (e) => {
        getCfg().exterior.body = e.target.value;
        calculateSpecs();
    });
    document.getElementById('aero-front').addEventListener('change', (e) => {
        getCfg().exterior.aeroFront = e.target.value;
        calculateSpecs();
    });
    document.getElementById('aero-rear').addEventListener('change', (e) => {
        getCfg().exterior.aeroRear = e.target.value;
        calculateSpecs();
    });
    document.getElementById('aero-under').addEventListener('change', (e) => {
        getCfg().exterior.aeroUnder = e.target.value;
        calculateSpecs();
    });
}

// Global initialization
window.onload = init;
