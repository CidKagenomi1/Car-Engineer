/**
 * EngineAnimation - Handles the animation loop and mechanical phase synchronization.
 * Fixed by restoring True Kinematic Math (Delta Time).
 */
class EngineAnimation {
    constructor(onRender) {
        this.phase = 0;
        this.vibration = 0;
        this.onRender = onRender;
        this.rpmOverlay = document.getElementById('visualizer-rpm-overlay');
        
        // Setup timestamp untuk akurasi rotasi (Delta Time)
        this.lastTime = performance.now();
        this.animationFrameId = null;
    }

    start() {
        if (this.animationFrameId) return; // Cegah double-loop
        
        this.lastTime = performance.now();
        const loop = (currentTime) => {
            // Hitung selisih waktu dalam detik (Delta Time)
            let dt = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;

            // PENTING: Cap Delta Time untuk mencegah lonjakan besar (Infinity Error) jika tab tidak aktif
            if (dt > 0.1) dt = 0.1;

            this.update(dt);
            
            if (this.onRender) {
                this.onRender(this.phase, this.vibration);
            }
            
            this.animationFrameId = requestAnimationFrame(loop);
        };
        this.animationFrameId = requestAnimationFrame(loop);
    }

    stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    update(dt) {
        // Ambil RPM dari AppState secara dinamis
        let rawRpm = window.AppState?.rpm || window.AppState?.config?.engine?.rpm || 0;
        
        // Base idle speed 100 RPM agar mesin tidak pernah "membeku" dan tetap terlihat teknis
        const currentRpm = rawRpm === 0 ? 100 : rawRpm; 
        
        // 1. Konversi RPM ke Radians per second
        const radiansPerSec = (currentRpm / 60) * (Math.PI * 2);
        
        // 2. Putar crankshaft (arah sebaliknya / minus)
        this.phase -= radiansPerSec * dt;
        
        // 3. Wrap 0-2PI agar tidak memicu floating point error (Pencegahan Memory Leak)
        const TWO_PI = Math.PI * 2;
        this.phase = ((this.phase % TWO_PI) + TWO_PI) % TWO_PI;
        
        // 4. Intensitas getaran
        this.vibration = Math.pow((currentRpm / 8000), 2) * 2.0;

        // 5. Update UI Overlay
        if (this.rpmOverlay) {
            this.rpmOverlay.textContent = `${Math.round(rawRpm)} RPM`;
        }
    }
}

window.EngineAnimation = EngineAnimation;
