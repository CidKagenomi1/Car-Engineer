/**
 * Car Schema - 6 Fundamental Variables Definition
 * Car Engineer: Character Tuning Foundation
 */

export const DEFAULT_CAR_CONFIG = {
    metadata: {
        id: 'car_default_01',
        name: 'Project Alpha (Prototype)',
        author: 'Lead Engineer',
        created: new Date().toISOString()
    },

    // 1. CHASSIS (Rangka, Geometri & Bobot)
    chassis: {
        weightKg: 1350,                // 600 - 2500 kg
        weightDistributionFront: 53,   // 35% - 70% (Depan vs Belakang)
        wheelbaseMm: 2600,             // 2100 - 3400 mm
        trackWidthFrontMm: 1540,       // 1300 - 1900 mm
        trackWidthRearMm: 1560,        // 1300 - 1900 mm
        centerOfGravityHeightMm: 450,  // 350 - 650 mm
        torsionalRigidityKnmDeg: 35    // 10 - 75 kNm/deg (Kekakuan torsional)
    },

    // 2. POWERTRAIN (Karakter Mesin & Penyaluran Tenaga)
    powertrain: {
        powerHP: 500,                  // Tenaga puncak (HP)
        torqueNm: 950,                 // Torsi puncak (Nm)
        peakPowerRPM: 7200,            // RPM tenaga puncak
        peakTorqueRPM: 3800,           // RPM torsi puncak
        redlineRPM: 8000,              // Batas putaran mesin
        idleRPM: 900,                  // RPM idle
        throttleResponse: 85,          // 0 - 100% sensitivitas pedal
        aspiration: 'twin-turbo',      // 'na', 'turbo', 'twin-turbo', 'supercharger', 'electric'
        boostLagPct: 25                // 0 - 100% jeda respon turbo
    },

    // 3. DRIVETRAIN (Penyaluran Traksi & Diferensial)
    drivetrain: {
        driveType: 'awd',              // 'fwd', 'rwd', 'awd'
        awdFrontSplitPct: 30,          // 0 - 100% (misal 30 = 30% Depan / 70% Belakang)
        transmissionType: 'dual-clutch', // 'manual', 'sequential', 'dual-clutch', 'automatic'
        gearCount: 7,                  // 4 - 8 gigi
        finalDriveRatio: 3.73,         // 2.50 - 5.00
        lsdType: 'clutch-pack',        // 'open', 'clutch-pack', 'torsen', 'spool', 'electronic'
        lsdAccelLockPct: 65,           // 0 - 100% penguncian saat akselerasi
        lsdDecelLockPct: 40,           // 0 - 100% penguncian saat deselerasi/pengereman
        lsdPreloadNm: 80               // 0 - 250 Nm torsi awal diferensial
    },

    // 4. SUSPENSION (Kaki-Kaki, Kekakuan & Redaman)
    suspension: {
        typeFront: 'double-wishbone',  // 'double-wishbone', 'macpherson', 'multi-link'
        typeRear: 'multi-link',        // 'double-wishbone', 'multi-link', 'solid-axle'
        springRateFrontNmm: 90,        // 25 - 220 N/mm
        springRateRearNmm: 110,        // 25 - 220 N/mm
        preloadFrontMm: 15,            // 0 - 45 mm
        preloadRearMm: 20,             // 0 - 45 mm
        reboundFrontNms: 3800,         // 1200 - 7500 N/(m/s)
        reboundRearNms: 4200,          // 1200 - 7500 N/(m/s)
        compressionFrontNms: 1800,     // 600 - 4000 N/(m/s)
        compressionRearNms: 2000,      // 600 - 4000 N/(m/s)
        antiRollBarFrontNmm: 65,       // 10 - 160 N/mm
        antiRollBarRearNmm: 75,        // 10 - 160 N/mm
        rideHeightFrontMm: 115,        // 60 - 200 mm
        rideHeightRearMm: 120,         // 60 - 200 mm
        camberFrontDeg: -2.2,          // -5.0 s/d 0.0 derajat
        camberRearDeg: -1.5            // -4.0 s/d 0.0 derajat
    },

    // 5. TIRES (Senyawa, Dimensi & Karakter Lepas Grip)
    tires: {
        compound: 'semi-slick',        // 'eco', 'street-touring', 'performance-sport', 'semi-slick', 'full-slick', 'drift-hard'
        widthFrontMm: 255,             // 175 - 345 mm
        widthRearMm: 285,              // 175 - 345 mm
        aspectRatioFront: 35,          // 25 - 65
        aspectRatioRear: 30,           // 25 - 65
        rimSizeInch: 19,               // 14 - 22 inci
        pressureFrontPsi: 32,          // 22 - 45 PSI
        pressureRearPsi: 30,           // 22 - 45 PSI
        breakawayType: 'progressive'   // 'progressive', 'linear', 'sharp-snap'
    },

    // 6. CONTROL SYSTEM (Bantuan Elektronik vs Raw Analog)
    controlSystem: {
        absActive: true,               // Sistem rem anti-lock
        absAggressiveness: 3,          // 1 (longgar) - 5 (sangat intervensi)
        tcsActive: false,              // Kontrol traksi
        tcsSlipAllowedPct: 15,         // 2% - 30% batas selip roda sebelum dipotong
        escActive: false,              // Kontrol stabilitas yaw
        escInterventionRate: 2,        // 1 - 5
        torqueVectoringActive: true,   // Bantuan rotasi tikungan aktif
        torqueVectoringBiasPct: 40,    // 0 - 100% agresivitas transfer torsi luar
        steeringFeel: 'hydraulic-heavy' // 'analog-raw', 'hydraulic-heavy', 'electric-adaptive'
    }
};

/**
 * Batas Validasi Variabel (Min, Max, Step, Unit, Label)
 */
export const VARIABLE_METADATA = {
    chassis: {
        weightKg: { label: 'Curb Weight', min: 600, max: 2500, step: 10, unit: 'kg' },
        weightDistributionFront: { label: 'Weight Dist. (Front)', min: 35, max: 70, step: 1, unit: '%' },
        wheelbaseMm: { label: 'Wheelbase', min: 2100, max: 3400, step: 10, unit: 'mm' },
        trackWidthFrontMm: { label: 'Track Width Front', min: 1300, max: 1900, step: 5, unit: 'mm' },
        trackWidthRearMm: { label: 'Track Width Rear', min: 1300, max: 1900, step: 5, unit: 'mm' },
        centerOfGravityHeightMm: { label: 'Center of Gravity Height', min: 350, max: 650, step: 5, unit: 'mm' },
        torsionalRigidityKnmDeg: { label: 'Torsional Rigidity', min: 10, max: 75, step: 1, unit: 'kNm/deg' }
    },
    powertrain: {
        powerHP: { label: 'Peak Power', min: 60, max: 2000, step: 5, unit: 'HP' },
        torqueNm: { label: 'Peak Torque', min: 80, max: 2500, step: 10, unit: 'Nm' },
        peakPowerRPM: { label: 'Peak Power RPM', min: 3500, max: 12000, step: 100, unit: 'RPM' },
        peakTorqueRPM: { label: 'Peak Torque RPM', min: 1500, max: 9000, step: 100, unit: 'RPM' },
        redlineRPM: { label: 'Redline Limiter', min: 4500, max: 13000, step: 100, unit: 'RPM' },
        throttleResponse: { label: 'Throttle Sensitivity', min: 10, max: 100, step: 1, unit: '%' },
        boostLagPct: { label: 'Turbo / Induction Lag', min: 0, max: 100, step: 5, unit: '%' }
    },
    drivetrain: {
        awdFrontSplitPct: { label: 'AWD Front Torque Split', min: 0, max: 100, step: 5, unit: '%' },
        gearCount: { label: 'Gear Count', min: 4, max: 8, step: 1, unit: 'spd' },
        finalDriveRatio: { label: 'Final Drive Ratio', min: 2.50, max: 5.20, step: 0.05, unit: ':1' },
        lsdAccelLockPct: { label: 'LSD Accel Lock', min: 0, max: 100, step: 5, unit: '%' },
        lsdDecelLockPct: { label: 'LSD Decel Lock', min: 0, max: 100, step: 5, unit: '%' },
        lsdPreloadNm: { label: 'LSD Preload', min: 0, max: 250, step: 5, unit: 'Nm' }
    },
    suspension: {
        springRateFrontNmm: { label: 'Spring Rate Front', min: 25, max: 220, step: 5, unit: 'N/mm' },
        springRateRearNmm: { label: 'Spring Rate Rear', min: 25, max: 220, step: 5, unit: 'N/mm' },
        preloadFrontMm: { label: 'Preload Front', min: 0, max: 45, step: 1, unit: 'mm' },
        preloadRearMm: { label: 'Preload Rear', min: 0, max: 45, step: 1, unit: 'mm' },
        reboundFrontNms: { label: 'Damper Rebound Front', min: 1200, max: 7500, step: 100, unit: 'N/(m/s)' },
        reboundRearNms: { label: 'Damper Rebound Rear', min: 1200, max: 7500, step: 100, unit: 'N/(m/s)' },
        compressionFrontNms: { label: 'Damper Bump Front', min: 600, max: 4000, step: 50, unit: 'N/(m/s)' },
        compressionRearNms: { label: 'Damper Bump Rear', min: 600, max: 4000, step: 50, unit: 'N/(m/s)' },
        antiRollBarFrontNmm: { label: 'Anti-Roll Bar Front', min: 10, max: 160, step: 5, unit: 'N/mm' },
        antiRollBarRearNmm: { label: 'Anti-Roll Bar Rear', min: 10, max: 160, step: 5, unit: 'N/mm' },
        rideHeightFrontMm: { label: 'Ride Height Front', min: 60, max: 200, step: 2, unit: 'mm' },
        rideHeightRearMm: { label: 'Ride Height Rear', min: 60, max: 200, step: 2, unit: 'mm' },
        camberFrontDeg: { label: 'Camber Front', min: -5.0, max: 0.0, step: 0.1, unit: '°' },
        camberRearDeg: { label: 'Camber Rear', min: -4.0, max: 0.0, step: 0.1, unit: '°' }
    },
    tires: {
        widthFrontMm: { label: 'Tire Width Front', min: 175, max: 345, step: 10, unit: 'mm' },
        widthRearMm: { label: 'Tire Width Rear', min: 175, max: 345, step: 10, unit: 'mm' },
        pressureFrontPsi: { label: 'Tire Pressure Front', min: 22, max: 45, step: 1, unit: 'psi' },
        pressureRearPsi: { label: 'Tire Pressure Rear', min: 22, max: 45, step: 1, unit: 'psi' }
    },
    controlSystem: {
        tcsSlipAllowedPct: { label: 'TCS Slip Target', min: 2, max: 30, step: 1, unit: '%' },
        torqueVectoringBiasPct: { label: 'Torque Vectoring Bias', min: 0, max: 100, step: 5, unit: '%' }
    }
};
