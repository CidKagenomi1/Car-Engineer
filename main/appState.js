/**
 * Global App State
 */

window.AppState = {
    // The active car configuration
    config: JSON.parse(JSON.stringify(window.DEFAULT_CONFIG)),
    
    // UI state
    isSimulating: false,
    activeTab: 'engine',
    cheatsActive: false,
    cheats: {
        customCylinders: false,
        aeroOverride: false,
        unstablePhysics: false
    },
    
    // Constants used across modules
    cylinderOptions: {
        inline: [3, 4, 5, 6, 8],
        v: [6, 8, 10, 12, 16],
        boxer: [4, 6, 8],
        wankel: [2, 3, 4, 6], 
        radial: [3, 5, 7, 9],
        vr: [5, 6],
        w: [8, 12, 16],
        none: [0]
    },
    
    materialWeights: {
        'cast-iron': 20,
        'cast-aluminum': 12,
        'billet-aluminum': 14,
        'magnesium': 8
    }
};

// Create a shortcut to config for backward compatibility
window.config = window.AppState.config;
window.cylinderOptions = window.AppState.cylinderOptions;
window.materialWeights = window.AppState.materialWeights;
