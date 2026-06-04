/**
 * Car Results UI Management
 */

class CarResults {
    static init() {
        this.statHP = safeGetElement('stat-hp', 'Stats');
        this.statTorque = safeGetElement('stat-torque', 'Stats');
        this.statDisplacement = safeGetElement('stat-displacement', 'Stats');
        this.statWeight = safeGetElement('stat-weight', 'Stats');
        this.statHandling = safeGetElement('stat-handling', 'Stats');
        this.statComfort = safeGetElement('stat-comfort', 'Stats');
        this.statSafety = safeGetElement('stat-safety', 'Stats');
        this.statAero = safeGetElement('stat-aero', 'Stats');

        this.summaryLayout = safeGetElement('summary-layout', 'Summary');
        this.summaryMaterial = safeGetElement('summary-material', 'Summary');
        this.summaryValvetrain = safeGetElement('summary-valvetrain', 'Summary');
        this.summaryAspiration = safeGetElement('summary-aspiration', 'Summary');
        this.summaryHybrid = safeGetElement('summary-hybrid', 'Summary');
        this.summaryDrivetrain = safeGetElement('summary-drivetrain', 'Summary');
        this.summaryChassis = safeGetElement('summary-chassis', 'Summary');
    }

    static updateSidebar(results) {
        if (results.hp > 0) {
            this.setAdaptiveValue(this.statHP, `${Math.round(results.hp).toLocaleString()} HP`);
            this.statHP.style.color = '#10b981'; // Glowing neon green for tested/certified
            this.statHP.style.textShadow = '0 0 10px rgba(16, 185, 129, 0.4)';
            
            const labelEl = this.statHP.previousElementSibling || this.statHP.parentElement.querySelector('span:first-child');
            if (labelEl) labelEl.textContent = 'Tested HP';
        } else {
            this.setAdaptiveValue(this.statHP, `${Math.round(results.estHP || 0).toLocaleString()} HP`);
            this.statHP.style.color = '#94a3b8'; // Slate grey for uncertified estimates
            this.statHP.style.textShadow = 'none';
            
            const labelEl = this.statHP.previousElementSibling || this.statHP.parentElement.querySelector('span:first-child');
            if (labelEl) labelEl.textContent = 'Estimated HP';
        }
        
        if (results.torque > 0) {
            this.setAdaptiveValue(this.statTorque, `${Math.round(results.torque).toLocaleString()} Nm`);
            this.statTorque.style.color = '#10b981';
            this.statTorque.style.textShadow = '0 0 10px rgba(16, 185, 129, 0.4)';
            
            const labelEl = this.statTorque.previousElementSibling || this.statTorque.parentElement.querySelector('span:first-child');
            if (labelEl) labelEl.textContent = 'Tested Torque';
        } else {
            this.setAdaptiveValue(this.statTorque, `${Math.round(results.estTorque || 0).toLocaleString()} Nm`);
            this.statTorque.style.color = '#94a3b8';
            this.statTorque.style.textShadow = 'none';
            
            const labelEl = this.statTorque.previousElementSibling || this.statTorque.parentElement.querySelector('span:first-child');
            if (labelEl) labelEl.textContent = 'Est. Torque';
        }
        
        const ccVal = results.cc > 0 ? `${results.cc.toLocaleString()} cc` : '0 cc';
        this.setAdaptiveValue(this.statDisplacement, ccVal);
        
        const weightVal = results.weight > 0 ? `${results.weight.toLocaleString()} kg` : '0 kg';
        this.setAdaptiveValue(this.statWeight, weightVal);

        this.statHandling.textContent = results.handling;
        this.statComfort.textContent = results.comfort;

        // NCAP Safety Rating (1-5 Stars)
        const safetyValue = results.safety || 0;
        const ncapStars = Math.max(1, Math.min(5, Math.floor(safetyValue / 20)));
        const safetyEl = document.getElementById('stat-safety');
        if (safetyEl) {
            safetyEl.innerHTML = `
                <span style="color: #fbbf24;">${'★'.repeat(ncapStars)}${'☆'.repeat(5 - ncapStars)}</span>
                <span style="font-size: 0.7rem; color: #64748b; margin-left: 5px;">NCAP</span>
            `;
            safetyEl.style.color = ncapStars >= 4 ? '#10b981' : (ncapStars >= 2 ? '#fbbf24' : '#ef4444');
        }
        
        const aeroEl = document.getElementById('stat-aero');
        if (aeroEl) {
            const relText = `${results.reliability}/100`;
            this.setAdaptiveValue(aeroEl, relText);
        }

        // Update real-time aero status
        const dragVal = document.getElementById('aero-drag-val');
        const downforceVal = document.getElementById('aero-downforce-val');
        if (dragVal) dragVal.textContent = results.drag.toFixed(2);
        if (downforceVal) downforceVal.textContent = `${results.downforce} kg`;
    }

    static setAdaptiveValue(el, text) {
        if (!el) return;
        const len = text.length;
        
        // Base Font Size: 1.8rem
        let fontSize = '1.8rem';
        if (len > 12) fontSize = '1.0rem';
        else if (len > 10) fontSize = '1.2rem';
        else if (len > 8) fontSize = '1.3rem';
        else if (len > 6) fontSize = '1.5rem';

        el.style.fontSize = fontSize;
        el.textContent = text;
    }

    static updateSummaries(config) {
        if (config.engine.type) {
            this.summaryLayout.innerHTML = `<strong>ICE:</strong> ${config.engine.type.toUpperCase()} ${config.engine.cylinders} (${config.engine.redline} RPM)`;
            this.summaryMaterial.innerHTML = `<strong>Block:</strong> ${config.engine.material}`;
            
            if (config.engine.type === 'wankel') {
                this.summaryValvetrain.innerHTML = `<strong>Porting:</strong> ${config.engine.wankelPorting}`;
            } else {
                this.summaryValvetrain.innerHTML = `<strong>Valvetrain:</strong> ${config.engine.camshaft.toUpperCase()} ${config.engine.valves}V ${config.engine.vvt ? 'VVT' : ''}`;
            }
            this.summaryAspiration.innerHTML = `<strong>Aspiration:</strong> ${config.engine.aspiration.replace('-', ' ').toUpperCase()}`;
        }
        
        this.summaryHybrid.innerHTML = `<strong>Hybrid:</strong> ${config.hybrid.type.toUpperCase()}`;
        this.summaryDrivetrain.innerHTML = `<strong>Drivetrain:</strong> ${config.undercarriage.drive.toUpperCase()} ${config.undercarriage.transmission.toUpperCase()}`;
        
        if (this.summaryChassis) {
            const chassisVal = config.exterior.chassis || '--';
            // Try to find the label from the select options
            const chassisLabel = document.querySelector(`#chassis-type option[value="${chassisVal}"]`)?.textContent || chassisVal;
            this.summaryChassis.innerHTML = `<strong>Chassis:</strong> ${chassisLabel.toUpperCase()}`;
        }
    }
}

window.CarResults = CarResults;
