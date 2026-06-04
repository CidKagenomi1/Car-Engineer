/**
 * Car Data Management (Save/Load/Delete/Export/Import)
 */

const STORAGE_KEYS = {
    SAVED_CARS: 'carEngineer_savedCars',
    LAST_EDITED: 'carEngineer_lastEdited'
};

class CarManager {
    static generateCarId() {
        return 'car_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    static createCarData(carName, configObject) {
        return {
            id: this.generateCarId(),
            name: carName || `Build ${new Date().toLocaleDateString()}`,
            timestamp: new Date().toISOString(),
            config: JSON.parse(JSON.stringify(configObject))
        };
    }

    static saveCar(name, config) {
        return safeExecute(() => {
            const cars = this.getAllSavedCars();
            
            // Generate a fresh set of reviews and ratings for this build
            let reviews = {};
            if (window.ReviewGenerator) {
                reviews = window.ReviewGenerator.generateAllReviews({ name, config });
            }

            const carData = {
                id: this.generateCarId(),
                name: name || `Build ${new Date().toLocaleDateString()}`,
                timestamp: new Date().toISOString(),
                config: JSON.parse(JSON.stringify(config)),
                reviews: reviews
            };
            
            cars.push(carData);
            
            try {
                localStorage.setItem(STORAGE_KEYS.SAVED_CARS, JSON.stringify(cars));
                localStorage.setItem(STORAGE_KEYS.LAST_EDITED, carData.id);
                notify('CAR SAVED', `${carData.name} has been added to your garage with professional reviews!`, 'success');
                return carData;
            } catch (e) {
                if (e.name === 'QuotaExceededError') {
                    throw new Error('Storage is full! Please delete some old builds.');
                }
                throw e;
            }
        }, 'Saving Car');
    }

    static getAllCars() {
        return this.getAllSavedCars();
    }

    static getAllSavedCars() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.SAVED_CARS);
            if (!saved) return [];
            const parsed = JSON.parse(saved);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Error parsing saved cars:', error);
            notify('Data Corruption', 'Failed to load saved cars. Local storage data might be corrupted.', 'warning');
            return [];
        }
    }

    static getCarById(id) {
        const cars = this.getAllSavedCars();
        return cars.find(car => car.id === id);
    }

    static getCarByIndex(index) {
        const cars = this.getAllSavedCars();
        return cars[index];
    }

    static deleteCar(id) {
        let cars = this.getAllSavedCars();
        cars = cars.filter(car => car.id !== id);
        localStorage.setItem(STORAGE_KEYS.SAVED_CARS, JSON.stringify(cars));
    }

    static deleteCarByIndex(index) {
        const cars = this.getAllSavedCars();
        if (index >= 0 && index < cars.length) {
            cars.splice(index, 1);
            localStorage.setItem(STORAGE_KEYS.SAVED_CARS, JSON.stringify(cars));
        }
    }

    static exportToFile(carId) {
        return safeExecute(() => {
            const car = this.getCarById(carId);
            if (!car) throw new Error('Car not found');

            const jsonString = JSON.stringify(car, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            
            link.href = url;
            link.download = `${car.name.replace(/\s+/g, '_')}_${car.id}.json`;
            link.click();
            
            URL.revokeObjectURL(url);
            notify('Export Successful', `Build "${car.name}" exported as JSON.`, 'success');
        }, 'Export');
    }

    static importFromFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('No file selected'));
                return;
            }

            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (!data.id || !data.config || !data.name) {
                        throw new Error('Invalid car file format: Missing required fields');
                    }

                    data.id = this.generateCarId();
                    data.timestamp = new Date().toISOString();
                    
                    const savedCars = this.getAllSavedCars();
                    savedCars.push(data);
                    localStorage.setItem(STORAGE_KEYS.SAVED_CARS, JSON.stringify(savedCars));
                    
                    notify('Import Successful', `${data.name} has been imported to your garage.`, 'success');
                    resolve(data);
                } catch (error) {
                    notify('Import Failed', error.message, 'error');
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                notify('Import Error', 'Failed to read the file.', 'error');
                reject(new Error('Failed to read file'));
            };
            reader.readAsText(file);
        });
    }
}

window.CarManager = CarManager;
window.STORAGE_KEYS = STORAGE_KEYS;
