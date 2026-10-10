/**
 * Sample Car Presets Demonstrating Distinct Characters
 * Car Engineer: Character Tuning Foundation
 */

export const SAMPLE_PRESETS = [
    {
        id: 'preset_godzilla',
        name: 'The AWD Catapult (GT-R Spec)',
        description: '500 HP, AWD 30-70 split, LSD aktif, dan traksi brutal melesat keluar tikungan.',
        config: {
            chassis: {
                weightKg: 1560,
                weightDistributionFront: 54,
                wheelbaseMm: 2780,
                trackWidthFrontMm: 1590,
                trackWidthRearMm: 1600,
                centerOfGravityHeightMm: 460,
                torsionalRigidityKnmDeg: 42
            },
            powertrain: {
                powerHP: 550,
                torqueNm: 680,
                peakPowerRPM: 6800,
                peakTorqueRPM: 3600,
                redlineRPM: 8000,
                idleRPM: 850,
                throttleResponse: 85,
                aspiration: 'twin-turbo',
                boostLagPct: 20
            },
            drivetrain: {
                driveType: 'awd',
                awdFrontSplitPct: 30, // 30% Depan / 70% Belakang
                transmissionType: 'dual-clutch',
                gearCount: 6,
                finalDriveRatio: 3.70,
                lsdType: 'clutch-pack',
                lsdAccelLockPct: 60,
                lsdDecelLockPct: 35,
                lsdPreloadNm: 90
            },
            suspension: {
                typeFront: 'double-wishbone',
                typeRear: 'multi-link',
                springRateFrontNmm: 110,
                springRateRearNmm: 120,
                preloadFrontMm: 18,
                preloadRearMm: 20,
                reboundFrontNms: 4500,
                reboundRearNms: 4800,
                compressionFrontNms: 2200,
                compressionRearNms: 2400,
                antiRollBarFrontNmm: 80,
                antiRollBarRearNmm: 70,
                rideHeightFrontMm: 115,
                rideHeightRearMm: 120,
                camberFrontDeg: -2.0,
                camberRearDeg: -1.5
            },
            tires: {
                compound: 'semi-slick',
                widthFrontMm: 285,
                widthRearMm: 285,
                aspectRatioFront: 35,
                aspectRatioRear: 35,
                rimSizeInch: 20,
                pressureFrontPsi: 32,
                pressureRearPsi: 30,
                breakawayType: 'progressive'
            },
            controlSystem: {
                absActive: true,
                absAggressiveness: 3,
                tcsActive: false,
                tcsSlipAllowedPct: 12,
                escActive: false,
                escInterventionRate: 2,
                torqueVectoringActive: true,
                torqueVectoringBiasPct: 50,
                steeringFeel: 'hydraulic-heavy'
            }
        }
    },
    {
        id: 'preset_drift_missile',
        name: 'The Tail-Happy Hoonigan (RWD Drift)',
        description: 'Torsi instan, RWD, LSD 2-Way 85% lock, ban belakang lentur, tanpa kontrol traksi.',
        config: {
            chassis: {
                weightKg: 1180,
                weightDistributionFront: 52,
                wheelbaseMm: 2475,
                trackWidthFrontMm: 1510,
                trackWidthRearMm: 1530,
                centerOfGravityHeightMm: 440,
                torsionalRigidityKnmDeg: 28
            },
            powertrain: {
                powerHP: 450,
                torqueNm: 580,
                peakPowerRPM: 6500,
                peakTorqueRPM: 3400,
                redlineRPM: 7800,
                idleRPM: 950,
                throttleResponse: 95,
                aspiration: 'turbo',
                boostLagPct: 15
            },
            drivetrain: {
                driveType: 'rwd',
                awdFrontSplitPct: 0,
                transmissionType: 'manual',
                gearCount: 5,
                finalDriveRatio: 4.08,
                lsdType: 'clutch-pack',
                lsdAccelLockPct: 85, // Kuncian kuat untuk slide mudah
                lsdDecelLockPct: 60,
                lsdPreloadNm: 140
            },
            suspension: {
                typeFront: 'macpherson',
                typeRear: 'multi-link',
                springRateFrontNmm: 80,
                springRateRearNmm: 65, // Belakang lebih empuk untuk cengkeraman saat slide
                preloadFrontMm: 10,
                preloadRearMm: 12,
                reboundFrontNms: 3600,
                reboundRearNms: 2800,
                compressionFrontNms: 1800,
                compressionRearNms: 1400,
                antiRollBarFrontNmm: 60,
                antiRollBarRearNmm: 85, // Belakang kaku memicu oversteer
                rideHeightFrontMm: 105,
                rideHeightRearMm: 110,
                camberFrontDeg: -4.5, // Camber depan agresif untuk kontak ban saat lock
                camberRearDeg: -0.8
            },
            tires: {
                compound: 'drift-hard',
                widthFrontMm: 235,
                widthRearMm: 255,
                aspectRatioFront: 40,
                aspectRatioRear: 40,
                rimSizeInch: 18,
                pressureFrontPsi: 28,
                pressureRearPsi: 38,
                breakawayType: 'progressive'
            },
            controlSystem: {
                absActive: false,
                absAggressiveness: 1,
                tcsActive: false,
                tcsSlipAllowedPct: 30,
                escActive: false,
                escInterventionRate: 1,
                torqueVectoringActive: false,
                torqueVectoringBiasPct: 0,
                steeringFeel: 'analog-raw'
            }
        }
    },
    {
        id: 'preset_touge_apex',
        name: 'The Touge Apex Hunter (Lightweight NA)',
        description: 'Bodi 1000kg seimbang 50:50, mesin high-revving 9000 RPM, presisi pisau bedah.',
        config: {
            chassis: {
                weightKg: 1040,
                weightDistributionFront: 50,
                wheelbaseMm: 2380,
                trackWidthFrontMm: 1490,
                trackWidthRearMm: 1495,
                centerOfGravityHeightMm: 420,
                torsionalRigidityKnmDeg: 38
            },
            powertrain: {
                powerHP: 280,
                torqueNm: 250,
                peakPowerRPM: 8300,
                peakTorqueRPM: 6200,
                redlineRPM: 9000,
                idleRPM: 1000,
                throttleResponse: 98,
                aspiration: 'na',
                boostLagPct: 0
            },
            drivetrain: {
                driveType: 'rwd',
                awdFrontSplitPct: 0,
                transmissionType: 'manual',
                gearCount: 6,
                finalDriveRatio: 4.44,
                lsdType: 'torsen',
                lsdAccelLockPct: 45,
                lsdDecelLockPct: 25,
                lsdPreloadNm: 40
            },
            suspension: {
                typeFront: 'double-wishbone',
                typeRear: 'double-wishbone',
                springRateFrontNmm: 75,
                springRateRearNmm: 75,
                preloadFrontMm: 15,
                preloadRearMm: 15,
                reboundFrontNms: 3800,
                reboundRearNms: 3800,
                compressionFrontNms: 1900,
                compressionRearNms: 1900,
                antiRollBarFrontNmm: 50,
                antiRollBarRearNmm: 48,
                rideHeightFrontMm: 110,
                rideHeightRearMm: 115,
                camberFrontDeg: -2.8,
                camberRearDeg: -2.2
            },
            tires: {
                compound: 'performance-sport',
                widthFrontMm: 225,
                widthRearMm: 225,
                aspectRatioFront: 45,
                aspectRatioRear: 45,
                rimSizeInch: 17,
                pressureFrontPsi: 29,
                pressureRearPsi: 29,
                breakawayType: 'progressive'
            },
            controlSystem: {
                absActive: true,
                absAggressiveness: 2,
                tcsActive: false,
                tcsSlipAllowedPct: 15,
                escActive: false,
                escInterventionRate: 1,
                torqueVectoringActive: false,
                torqueVectoringBiasPct: 0,
                steeringFeel: 'hydraulic-heavy'
            }
        }
    }
];
