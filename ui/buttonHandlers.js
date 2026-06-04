/**
 * Global Button Handlers - VERSION 2.1 (STABLE)
 * Optimized for Electron with safe element attachment.
 */

class ButtonHandlers {
    static init() {
        const attach = (id, event, fn) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener(event, fn);
            else console.warn(`ButtonHandlers: Element #${id} not found, skipping listener.`);
        };

        // --- Main Menu ---
        attach('btn-build-car', 'click', () => {
            document.querySelectorAll('.app-container, .main-menu-container, .full-screen-container').forEach(s => s.style.display = 'none');
            safeGetElement('builder-screen').style.display = 'flex';
            setTimeout(() => { if (window.DynoRenderer) DynoRenderer.resize(); }, 100);
        });

        attach('btn-saved-car', 'click', () => {
            if (window.GarageUI) GarageUI.showGarage();
        });

        // --- Settings Hub (Main & Sidebar) ---
        attach('btn-setting-main', 'click', () => {
            if (window.SettingsUI) SettingsUI.showSettings();
        });

        attach('btn-setting-sidebar', 'click', () => {
            if (window.SettingsUI) SettingsUI.showSettings();
        });

        // --- System Actions ---
        attach('btn-exit', 'click', () => {
            confirmAction('Exit App', 'Are you sure you want to close the Car Engineer Simulator?', () => {
                window.close();
            });
        });

        attach('btn-back-menu', 'click', () => {
            safeGetElement('builder-screen').style.display = 'none';
            safeGetElement('main-menu').style.display = 'flex';
        });

        // --- Simulation & Save ---
        attach('btn-save-car-trigger', 'click', () => {
            ButtonHandlers.handleSaveRequest();
        });

        attach('btn-save-car-dyno', 'click', () => {
            ButtonHandlers.handleSaveRequest();
        });

        attach('btn-run-dyno', 'click', () => {
            if (window.DynoVisualization) DynoVisualization.runSimulation(AppState.config);
        });

        attach('btn-run-nurburgring', 'click', () => {
            if (window.TrackSimulation) TrackSimulation.runNurburgringTest(AppState.config);
        });

        attach('btn-run-autobahn', 'click', () => {
            if (window.TrackSimulation) TrackSimulation.runAutobahnTest(AppState.config);
        });

        attach('btn-competizione', 'click', () => {
            if (window.CompetizioneUI) CompetizioneUI.show();
        });
    }

    /**
     * handleSaveRequest
     */
    static handleSaveRequest() {
        if (window.CarCalculator) CarCalculator.calculateAll(AppState.config);
        
        if (window.ReviewSimulationUI) {
            ReviewSimulationUI.showReviewModal({
                name: AppState.config.name || 'Untitled Build',
                config: AppState.config
            });
        }
    }
}

window.ButtonHandlers = ButtonHandlers;
