/**
 * Sidebar UI Updates
 */

class SidebarUI {
    static update(results, config) {
        // Stats
        CarResults.updateSidebar(results);
        
        // Summaries
        CarResults.updateSummaries(config);
        
        // Visual feedback (optional)
        this.applyEffects(results);
    }

    static applyEffects(results) {
        const hpEl = document.getElementById('stat-hp');
        if (results.hp > 1000) {
            hpEl.style.color = '#f87171'; // Red for high power
            hpEl.style.textShadow = '0 0 10px rgba(248, 113, 113, 0.5)';
        } else {
            hpEl.style.color = '';
            hpEl.style.textShadow = '';
        }
    }
}

window.SidebarUI = SidebarUI;
