/**
 * Settings & Tuning UI - FULL SCREEN VERSION
 */

class SettingsUI {
    static showSettings() {
        const screen = document.getElementById('settings-screen');
        const grid = screen.querySelector('.settings-grid');
        
        const cheatStatus = AppState.cheatsActive ? 'ACTIVE' : 'LOCKED';
        const cheatColor = AppState.cheatsActive ? '#ef4444' : '#64748b';
        const cheatBtnText = AppState.cheatsActive ? '🔒 DISABLE ILLEGAL MODS' : '🔓 UNLOCK ILLEGAL ENGINEERING';

        grid.innerHTML = `
            <!-- General Settings -->
            <div class="form-section" style="background: rgba(30, 41, 59, 0.4); padding: 2rem; border-radius: 12px; border: 1px solid #334155;">
                <h3 style="color: #3b82f6; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 10px;">
                    <span>📁</span> APPLICATION CONTROL
                </h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: center;">
                    <div>
                        <p style="color: #94a3b8; font-size: 0.9rem; margin: 0;">Reset the builder to start a fresh project. All unsaved progress will be cleared.</p>
                    </div>
                    <button id="btn-reset-app-fs" class="btn-primary" style="background: #334155; border: 1px solid #475569; padding: 15px;">🔄 RELOAD SIMULATOR</button>
                </div>
            </div>

            <!-- Illegal Engineering -->
            <div style="padding: 2.5rem; background: rgba(120, 53, 15, 0.05); border-radius: 12px; border: 2px dashed #78350f;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <h3 style="color: #f59e0b; margin: 0; display: flex; align-items: center; gap: 10px;">
                        <span>⚠️</span> ILLEGAL ENGINEERING OVERRIDES
                    </h3>
                    <span id="cheat-status-badge-fs" style="font-size: 0.8rem; font-weight: bold; padding: 5px 15px; border-radius: 6px; background: ${cheatColor}; color: white; letter-spacing: 1px;">${cheatStatus}</span>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 300px; gap: 3rem; align-items: center;">
                    <p style="font-size: 0.95rem; color: #94a3b8; line-height: 1.6; margin: 0;">
                        Unlocking this mode enables the <strong>"Illegal Tuning"</strong> tab in the builder. This allows for beyond-spec cylinder counts, induction hijacking, and direct aerodynamic manipulation. Use at your own risk—physics may break.
                    </p>
                    <button id="btn-cheat-toggle-fs" class="btn-primary" style="background: ${AppState.cheatsActive ? '#b91c1c' : '#78350f'}; border: none; padding: 20px; font-size: 1rem;">
                        ${cheatBtnText}
                    </button>
                </div>
            </div>

            <!-- About -->
            <div style="text-align: center; margin-top: 2rem; color: #475569;">
                <p style="font-size: 0.8rem; letter-spacing: 2px;">CAR ENGINEER SIMULATOR | PRO EDITION v1.5</p>
                <p style="font-size: 0.7rem; margin-top: 10px;">Powered by High-Fidelity Physics Engine v2.4</p>
            </div>
        `;

        // Hide all screens and show settings
        document.querySelectorAll('.app-container, .main-menu-container, .full-screen-container').forEach(s => s.style.display = 'none');
        screen.style.display = 'flex';

        this.setupListeners(screen);
    }

    static setupListeners(screen) {
        // Back Button
        screen.querySelector('#btn-close-settings-screen').onclick = () => {
            screen.style.display = 'none';
            document.getElementById('main-menu').style.display = 'flex';
        };

        // Reset
        screen.querySelector('#btn-reset-app-fs').onclick = () => {
            confirmAction('Reset App', 'Are you sure you want to reload? You will lose unsaved progress.', () => {
                location.reload();
            });
        };

        // Cheat Toggle
        screen.querySelector('#btn-cheat-toggle-fs').onclick = () => {
            AppState.cheatsActive = !AppState.cheatsActive;
            
            const badge = screen.querySelector('#cheat-status-badge-fs');
            const btn = screen.querySelector('#btn-cheat-toggle-fs');
            const mainTuningTab = document.getElementById('tab-btn-tuning');

            if (AppState.cheatsActive) {
                badge.textContent = 'ACTIVE';
                badge.style.background = '#ef4444';
                btn.textContent = '🔒 DISABLE ILLEGAL MODS';
                btn.style.backgroundColor = '#b91c1c';
                if (mainTuningTab) mainTuningTab.style.display = 'block';
                notify('CHEATS ACTIVATED', 'Illegal Tuning tab unlocked.', 'warning');
            } else {
                badge.textContent = 'LOCKED';
                badge.style.background = '#64748b';
                btn.textContent = '🔓 UNLOCK ILLEGAL ENGINEERING';
                btn.style.backgroundColor = '#78350f';
                if (mainTuningTab) mainTuningTab.style.display = 'none';
                
                if (AppState.activeTab === 'tuning-tab') {
                    if (window.TabManager) TabManager.switchTab('engine-tab');
                }
            }

            window.dispatchEvent(new Event('configChanged'));
        };
    }
}

window.SettingsUI = SettingsUI;
