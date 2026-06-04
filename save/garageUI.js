/**
 * Garage / Saved Car UI - FULL SCREEN VERSION
 */

class GarageUI {
    static showGarage() {
        const screen = document.getElementById('garage-screen');
        const content = document.getElementById('garage-content');
        
        const cars = window.CarManager ? CarManager.getAllCars() : [];

        if (cars.length === 0) {
            content.innerHTML = `
                <div style="text-align: center; padding: 5rem; color: #475569;">
                    <div style="font-size: 5rem; margin-bottom: 2rem; opacity: 0.2;">🏎️</div>
                    <h2 style="font-size: 1.5rem; color: #64748b; letter-spacing: 1px;">YOUR GARAGE IS EMPTY</h2>
                    <p style="margin-top: 10px;">Start building and saving your engineered masterpieces!</p>
                    <button class="btn-primary" style="margin-top: 2rem; background: #3b82f6;" onclick="document.getElementById('btn-close-garage').click()">GO TO BUILDER</button>
                </div>
            `;
        } else {
            content.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 2rem;">
                    ${cars.map((car, index) => this.renderCarCard(car, index)).join('')}
                </div>
            `;
        }

        // Switch Screen
        document.querySelectorAll('.app-container, .main-menu-container, .full-screen-container').forEach(s => s.style.display = 'none');
        screen.style.display = 'flex';

        this.setupListeners(screen);
    }

    static renderCarCard(car, index) {
        const res = car.config.results;
        return `
            <div class="garage-card" style="background: #161e31; border: 1px solid #27344d; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.2s; border-left: 4px solid #3b82f6;">
                <div style="padding: 1.5rem; border-bottom: 1px solid #27344d; background: rgba(0,0,0,0.2);">
                    <h3 style="margin: 0; font-size: 1.3rem; color: #f1f5f9; display: flex; justify-content: space-between; align-items: center;">
                        ${car.name}
                        <span style="font-size: 0.7rem; color: #3b82f6; background: rgba(59, 130, 246, 0.1); padding: 4px 8px; border-radius: 4px;">#${index + 1}</span>
                    </h3>
                    <p style="margin: 5px 0 0 0; color: #64748b; font-size: 0.8rem;">${car.config.engine.type.toUpperCase()} | ${car.config.engine.cylinders} CYLINDERS</p>
                </div>
                
                <div style="padding: 1.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div class="stat-mini">
                        <span style="display: block; font-size: 0.6rem; color: #475569; text-transform: uppercase;">Power</span>
                        <span style="font-size: 1.1rem; font-weight: bold; color: #ef4444;">${res.hp} HP</span>
                    </div>
                    <div class="stat-mini">
                        <span style="display: block; font-size: 0.6rem; color: #475569; text-transform: uppercase;">Torque</span>
                        <span style="font-size: 1.1rem; font-weight: bold; color: #38bdf8;">${res.torque} Nm</span>
                    </div>
                    <div class="stat-mini">
                        <span style="display: block; font-size: 0.6rem; color: #475569; text-transform: uppercase;">Top Speed</span>
                        <span style="font-size: 1.1rem; font-weight: bold; color: #fbbf24;">${res.topSpeed || '--'} <small>km/h</small></span>
                    </div>
                    <div class="stat-mini">
                        <span style="display: block; font-size: 0.6rem; color: #475569; text-transform: uppercase;">Weight</span>
                        <span style="font-size: 1.1rem; font-weight: bold; color: #94a3b8;">${res.weight} <small>kg</small></span>
                    </div>
                </div>

                <!-- PERSISTENT REVIEWS -->
                ${car.reviews ? `
                <div style="padding: 1rem 1.5rem; background: rgba(0,0,0,0.1); border-top: 1px solid #1e293b; border-bottom: 1px solid #1e293b;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <div style="color: #fbbf24;">${'★'.repeat(Math.round(car.reviews.overallRating))}${'☆'.repeat(5 - Math.round(car.reviews.overallRating))}</div>
                        <div style="font-size: 0.65rem; color: #10b981; font-weight: bold;">VIRAL: ${car.reviews.viralScore}%</div>
                    </div>
                    <p style="margin: 0; font-size: 0.75rem; color: #94a3b8; font-style: italic; line-height: 1.4;">
                        "${car.reviews.twitter[0].content.substring(0, 90)}..."
                    </p>
                </div>
                ` : ''}

                <div style="margin-top: auto; padding: 1rem; background: rgba(0,0,0,0.3); display: flex; gap: 0.8rem;">
                    <button class="btn-primary" style="flex: 2; padding: 8px; font-size: 0.8rem; background: #3b82f6;" onclick="GarageUI.loadCar(${index})">LOAD BUILD</button>
                    <button class="btn-primary" style="flex: 1; padding: 8px; font-size: 0.8rem; background: #ef4444;" onclick="GarageUI.deleteCar(${index})">🗑️</button>
                </div>
            </div>
        `;
    }

    static setupListeners(screen) {
        screen.querySelector('#btn-close-garage').onclick = () => {
            screen.style.display = 'none';
            document.getElementById('main-menu').style.display = 'flex';
        };
    }

    static loadCar(index) {
        const car = CarManager.getCarByIndex(index);
        if (!car) return;
        
        AppState.config = JSON.parse(JSON.stringify(car.config));
        window.config = AppState.config;
        
        // Sync UI and show builder
        if (window.syncUIFromConfig) window.syncUIFromConfig();
        
        document.getElementById('garage-screen').style.display = 'none';
        document.getElementById('builder-screen').style.display = 'flex';
        
        notify('BUILD LOADED', `${car.name} is now in the builder.`, 'success');
    }

    static deleteCar(index) {
        confirmAction('Delete Car', 'Are you sure you want to scrap this build permanently?', () => {
            CarManager.deleteCarByIndex(index);
            this.showGarage(); // Refresh
            notify('CAR SCRAPPED', 'Build has been removed from the garage.', 'info');
        });
    }
}

window.GarageUI = GarageUI;
