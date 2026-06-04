/**
 * Engine UI Management
 */

class EngineUI {
    static init() {
        this.engineTypeSelect = safeGetElement('engine-type', 'Engine');
        this.cylinderGroup = safeGetElement('cylinder-group', 'Engine');
        this.cylinderLabel = safeGetElement('cylinder-label', 'Engine');
        this.cylinderSelect = safeGetElement('cylinder-count', 'Engine');
        this.pistonInternals = safeGetElement('piston-internals', 'Engine');
        this.wankelInternals = safeGetElement('wankel-internals', 'Engine');
        this.crDisplay = document.getElementById('cr-display');
        this.wankelCrDisplay = document.getElementById('wankel-cr-display');
    }

    static updateCylinderOptions(config) {
        const type = config.engine.type;
        if (!type) return;

        if (type === 'none') {
            this.cylinderGroup.style.display = 'none';
            this.pistonInternals.style.display = 'none';
            this.wankelInternals.style.display = 'none';
            // Also hide aspiration and other engine sections if they exist
            document.querySelectorAll('.form-section').forEach(section => {
                if (section.innerHTML.includes('Aspiration') || section.innerHTML.includes('Valvetrain')) {
                    section.style.display = 'none';
                }
            });
            return;
        } else {
            // Restore visibility for non-EV builds
            document.querySelectorAll('.form-section').forEach(section => {
                section.style.display = 'block';
            });
        }

        this.cylinderGroup.style.display = 'block';
        this.cylinderSelect.innerHTML = '';
        
        if (type === 'wankel') {
            this.cylinderLabel.textContent = 'Rotors';
            this.pistonInternals.style.display = 'none';
            this.wankelInternals.style.display = 'block';
        } else {
            this.cylinderLabel.textContent = 'Cylinders';
            this.pistonInternals.style.display = 'block';
            this.wankelInternals.style.display = 'none';
        }

        const options = AppState.cylinderOptions[type];
        options.forEach(num => {
            const opt = document.createElement('option');
            opt.value = num;
            opt.textContent = num;
            if (config.engine.cylinders === num) {
                opt.selected = true;
            }
            this.cylinderSelect.appendChild(opt);
        });
    }

    static syncToConfig(config) {
        this.updateCylinderOptions(config);
        if (this.crDisplay) {
            this.crDisplay.textContent = (config.engine.cr || 10).toFixed(1) + ':1';
        }
        if (this.wankelCrDisplay) {
            this.wankelCrDisplay.textContent = (config.engine.cr || 10).toFixed(1) + ':1';
        }
    }
}

window.EngineUI = EngineUI;
