/**
 * Tab Management
 */

class TabManager {
    static init() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                tabButtons.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(tabId).classList.add('active');
                
                AppState.activeTab = tabId;
                
                if (tabId === 'dyno-tab') {
                    setTimeout(() => { if (window.DynoRenderer) DynoRenderer.resize(); }, 100);
                }
                if (tabId === 'hybrid-tab') {
                    setTimeout(() => { if (window.HybridVisualizer) HybridVisualizer.init(); }, 100);
                }
                if (tabId === 'undercarriage-tab') {
                    setTimeout(() => { if (window.UndercarriageVisualizer) UndercarriageVisualizer.init(); }, 100);
                }
                if (tabId === 'exterior-tab') {
                    setTimeout(() => { if (window.ExteriorVisualizer) ExteriorVisualizer.init(); }, 100);
                }
            });
        });
    }

    static switchTab(tabId) {
        const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        if (btn) btn.click();
    }
}

window.TabManager = TabManager;
