/**
 * Competizione Mode UI - FIA Scrutineering Edition
 */

class CompetizioneUI {
    static init() {
        this.selectedCars = [];
        this.activeDiscipline = null;
    }

    static show() {
        const screen = document.getElementById('competizione-screen');
        const content = document.getElementById('competizione-content');
        this.selectedCars = [];
        
        content.innerHTML = `
            <div class="competizione-setup">
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 2rem;">
                    <span style="font-size: 2.5rem;">🏁</span>
                    <div>
                        <h2 style="color: #f1f5f9; margin: 0; letter-spacing: 2px;">SELECT CHAMPIONSHIP</h2>
                        <p style="color: #64748b; margin: 0;">Official FIA Technical Regulations apply to all entries.</p>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;">
                    ${this.renderDisciplineCard('wec', 'WEC LMGT3', 'GT3 homologated cars only. 480-580 HP. No Hybrids.', '🏎️')}
                    ${this.renderDisciplineCard('lemans', '24h Le Mans (Hypercar)', 'The pinnacle. 650-720 HP. LMDh/LMH Hybrid specs.', '⏱️')}
                    ${this.renderDisciplineCard('drag', 'Ultimate Drag Strip', 'Anything goes. Maximum power, minimum weight.', '🏁')}
                    ${this.renderDisciplineCard('megacar', 'Megacar Unlimited', 'Extreme builds only. Minimum 1200 HP required.', '🚀')}
                </div>
            </div>
        `;

        document.querySelectorAll('.app-container, .main-menu-container, .full-screen-container').forEach(s => s.style.display = 'none');
        screen.style.display = 'flex';
        this.setupListeners(screen);
    }

    static renderDisciplineCard(id, title, desc, icon) {
        return `
            <div class="discipline-card" onclick="CompetizioneUI.selectDiscipline('${id}')" style="
                background: #161e31; border: 1px solid #27344d; border-radius: 12px; padding: 2rem; 
                cursor: pointer; transition: all 0.3s;
            ">
                <div style="font-size: 3rem; margin-bottom: 1rem;">${icon}</div>
                <h3 style="color: #f1f5f9; margin-bottom: 0.5rem;">${title}</h3>
                <p style="color: #64748b; font-size: 0.85rem; line-height: 1.5;">${desc}</p>
                <div style="margin-top: 1.5rem; color: #ef4444; font-size: 0.75rem; font-weight: bold;">ENTER SCRUTINEERING ⮕</div>
            </div>
        `;
    }

    static selectDiscipline(id) {
        this.activeDiscipline = id;
        this.showCarSelection();
    }

    static showCarSelection() {
        const content = document.getElementById('competizione-content');
        const cars = window.CarManager ? CarManager.getAllCars() : [];
        const regs = RaceLogic.getRegulations(this.activeDiscipline);

        content.innerHTML = `
            <div class="competizione-layout" style="display: grid; grid-template-columns: 350px 1fr; gap: 2rem;">
                <!-- FIA REGULATION GUIDE (Left Panel) -->
                <aside class="fia-guide" style="background: rgba(15, 23, 42, 0.6); border: 1px solid #1e293b; border-radius: 12px; padding: 2rem; align-self: start;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 1.5rem; border-bottom: 1px solid #334155; padding-bottom: 1rem;">
                        <span style="font-size: 1.5rem;">📜</span>
                        <h3 style="color: #f1f5f9; margin: 0; font-size: 0.9rem; letter-spacing: 1px;">FIA TECHNICAL GUIDE</h3>
                    </div>
                    
                    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Class Homologation</span>
                            <div style="color: #ef4444; font-weight: bold; font-size: 1.1rem;">${regs.name}</div>
                        </div>
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Power Window</span>
                            <div style="color: #f1f5f9; font-size: 0.95rem; font-weight: 600;">${regs.minHP} - ${regs.maxHP} HP</div>
                        </div>
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Weight Range</span>
                            <div style="color: #f1f5f9; font-size: 0.95rem; font-weight: 600;">${regs.minWeight} - ${regs.maxWeight} kg</div>
                        </div>
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Hybrid Systems</span>
                            <div style="color: ${regs.hybridAllowed ? '#10b981' : '#ef4444'}; font-size: 0.95rem; font-weight: 600;">
                                ${regs.hybridAllowed ? '✓ ALLOWED (LMDh Spec)' : '❌ PROHIBITED'}
                            </div>
                        </div>
                        ${regs.allowedLayouts ? `
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Approved Layouts</span>
                            <div style="color: #94a3b8; font-size: 0.8rem; line-height: 1.4; margin-top: 5px;">
                                ${regs.allowedLayouts.map(e => e.toUpperCase()).join(', ')}
                            </div>
                        </div>
                        ` : ''}
                        ${regs.allowedCylinders ? `
                        <div>
                            <span style="color: #64748b; font-size: 0.7rem; text-transform: uppercase;">Homologated Cylinders</span>
                            <div style="color: #94a3b8; font-size: 0.8rem; line-height: 1.4; margin-top: 5px;">
                                ${regs.allowedCylinders.join(', ')} PISTONS
                            </div>
                        </div>
                        ` : ''}
                    </div>

                    <div style="margin-top: 2rem; padding: 1rem; background: rgba(0,0,0,0.3); border-radius: 6px; font-size: 0.75rem; color: #475569; line-height: 1.5;">
                        Note: Non-compliant cars will be marked as <strong>ILLEGAL</strong> and cannot participate in the qualifying session.
                    </div>
                </aside>

                <!-- CAR SELECTION (Right Panel) -->
                <div>
                    <div class="car-selection-header" style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); padding: 1.5rem; border-radius: 12px; border: 1px solid #1e293b;">
                        <h2 style="color: #f1f5f9; margin: 0; font-size: 1.3rem;">ENTRY REGISTRATION</h2>
                        <button class="btn-primary" id="btn-start-race-init" style="background: #10b981; padding: 15px 40px; font-weight: bold; box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);" disabled>SUBMIT TO FIA 🏁</button>
                    </div>

                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem;">
                        ${cars.length === 0 ? '<p style="color: #475569;">Garage empty. Return to builder.</p>' : ''}
                        ${cars.map((car, index) => this.renderSelectionCard(car, index)).join('')}
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-start-race-init').onclick = () => RaceLogic.startQualifying(this.activeDiscipline, this.selectedCars);
    }

    static renderSelectionCard(car, index) {
        const scrut = RaceLogic.scrutineerCar(this.activeDiscipline, car);
        const isSelected = this.selectedCars.includes(index);
        
        return `
            <div class="selection-card" onclick="${scrut.isEligible ? `CompetizioneUI.toggleCar(${index})` : ''}" style="
                background: #161e31; border: 2px solid ${isSelected ? '#10b981' : (scrut.isEligible ? '#27344d' : '#ef4444')}; 
                border-radius: 12px; padding: 1.5rem; cursor: ${scrut.isEligible ? 'pointer' : 'not-allowed'};
                transition: 0.2s; position: relative; opacity: ${scrut.isEligible ? '1' : '0.6'};
            ">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <h3 style="margin: 0; color: #f1f5f9; font-size: 1.1rem;">${car.name}</h3>
                    <span style="font-size: 0.65rem; font-weight: bold; padding: 2px 8px; border-radius: 4px; background: ${scrut.isEligible ? '#10b981' : '#ef4444'}; color: white;">
                        ${scrut.isEligible ? 'ELIGIBLE' : 'ILLEGAL'}
                    </span>
                </div>
                
                <div style="font-size: 0.8rem; color: #64748b; margin-bottom: 1rem;">
                    <div>${car.config.results.hp} HP / ${car.config.results.weight} KG</div>
                    <div style="margin-top: 4px;">Engine: ${car.config.engine.type.toUpperCase()}</div>
                </div>

                ${!scrut.isEligible ? `
                    <div style="background: rgba(239, 68, 68, 0.1); padding: 8px; border-radius: 6px; border-left: 3px solid #ef4444;">
                        ${scrut.issues.map(issue => `<div style="color: #ef4444; font-size: 0.7rem; margin-bottom: 2px;">• ${issue}</div>`).join('')}
                    </div>
                ` : ''}

                ${isSelected ? '<div style="position: absolute; bottom: 10px; right: 10px; color: #10b981; font-weight: bold;">SELECTED ✓</div>' : ''}
            </div>
        `;
    }

    static toggleCar(index) {
        if (this.selectedCars.includes(index)) {
            this.selectedCars = this.selectedCars.filter(i => i !== index);
        } else {
            if (this.selectedCars.length < 5) this.selectedCars.push(index);
            else notify('Selection Limit', 'Max 5 cars for qualifying.', 'info');
        }
        
        this.showCarSelection();
        const btn = document.getElementById('btn-start-race-init');
        if (btn) btn.disabled = this.selectedCars.length === 0;
    }

    static setupListeners(screen) {
        screen.querySelector('#btn-close-competizione').onclick = () => {
            screen.style.display = 'none';
            document.getElementById('main-menu').style.display = 'flex';
        };
    }
}

window.CompetizioneUI = CompetizioneUI;
