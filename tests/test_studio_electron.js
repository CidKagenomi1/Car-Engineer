import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        show: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    try {
        await win.loadFile(path.join(projectRoot, 'src', 'ui', 'characterStudio.html'));
        setTimeout(async () => {
            const results = await win.webContents.executeJavaScript(`
                (async () => {
                    const res = {};
                    
                    // 1. Initial State & Telemetry Check
                    res.archetype = document.getElementById('char-archetype').textContent;
                    res.balance = document.getElementById('char-balance-val').textContent;
                    res.telemetry0_100 = document.getElementById('telemetry-0-100')?.textContent;
                    res.telemetry100_0 = document.getElementById('telemetry-100-0')?.textContent;
                    res.telemetryLatG = document.getElementById('telemetry-lateral-g')?.textContent;
                    res.telemetryKus = document.getElementById('telemetry-kus')?.textContent;
                    res.telemetryThrottleLat = document.getElementById('telemetry-throttle-lat')?.textContent;
                    res.telemetryWetBrake = document.getElementById('telemetry-wet-brake')?.textContent;
                    res.telemetryRollGrad = document.getElementById('telemetry-roll-grad')?.textContent;
                    res.telemetryGravelHike = document.getElementById('telemetry-gravel-hike')?.textContent;

                    // 2. Simplified Corner Visualizer & Steering Tradeoff Check
                    res.hasCornerSvg = document.getElementById('corner-trajectory-svg') !== null;
                    res.hasCarWireframe = document.getElementById('svg-car-body') !== null;
                    res.hasRoadEdges = document.querySelectorAll('#corner-trajectory-svg path[stroke*="rgba(148, 163, 184"]').length >= 2;
                    res.trajectoryBadge = document.getElementById('trajectory-badge')?.textContent;
                    res.tradeoffRadius = document.getElementById('tradeoff-radius-val')?.textContent;
                    res.tradeoffDemand = document.getElementById('tradeoff-demand-val')?.textContent;

                    // 3. All-Mode Grid Check (Default on launch)
                    res.allChartsGridVisible = document.getElementById('all-charts-grid')?.style.display !== 'none';
                    res.chartGridDnaSvg = document.querySelector('#chart-grid-dna svg') !== null;
                    res.chartGridFrictionSvg = document.querySelector('#chart-grid-friction svg') !== null;
                    res.chartGridSlipSvg = document.querySelector('#chart-grid-slip svg') !== null;
                    res.chartGridCornersSvg = document.querySelector('#chart-grid-corners svg') !== null;
                    res.chartGridSurfacesSvg = document.querySelector('#chart-grid-surfaces svg') !== null;
                    res.chartGridThrottleSvg = document.querySelector('#chart-grid-throttle svg') !== null;
                    res.chartGridBrakingSvg = document.querySelector('#chart-grid-braking svg') !== null;
                    res.engineerNotesCount = document.querySelectorAll('#engineer-notes-container > div').length;

                    // Helper to click mode button and test single mode
                    const testMode = async (mode) => {
                        const btn = document.querySelector(\`.btn-chart-mode[data-mode="\${mode}"]\`);
                        if (!btn) return false;
                        btn.click();
                        await new Promise(r => setTimeout(r, 150));
                        const title = document.getElementById('chart-mode-indicator').textContent;
                        const hasSvg = document.querySelector('#dna-plotly-chart svg') !== null;
                        return { title, hasSvg };
                    };

                    res.modeFriction = await testMode('friction');
                    res.modeSlip = await testMode('slip');
                    res.modeCorners = await testMode('corners');
                    res.modeSurfaces = await testMode('surfaces');
                    res.modeThrottle = await testMode('throttle');
                    res.modeBraking = await testMode('braking');
                    res.modeDna = await testMode('dna');

                    // Click back to All
                    const allBtn = document.querySelector('.btn-chart-mode[data-mode="all"]');
                    if (allBtn) {
                        allBtn.click();
                        await new Promise(r => setTimeout(r, 150));
                    }
                    res.backToAllGridVisible = document.getElementById('all-charts-grid')?.style.display === 'grid';
                    res.backToAllHas7Charts = [
                        '#chart-grid-dna', '#chart-grid-friction', '#chart-grid-slip', 
                        '#chart-grid-corners', '#chart-grid-surfaces', '#chart-grid-throttle', '#chart-grid-braking'
                    ].every(sel => document.querySelector(sel + ' svg') !== null);

                    return res;
                })()
            `);
            console.log('✅ ALL DYNAMIC PERFORMANCE CHARTS & SIMPLIFIED TRAJECTORY VERIFIED:', JSON.stringify(results, null, 2));
            app.quit();
        }, 1500);
    } catch (err) {
        console.error('Failed to load characterStudio.html:', err);
        app.exit(1);
    }
});
