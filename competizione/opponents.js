/**
 * Official Competizione Opponents Database
 */

const OPPONENTS_DB = {
    hypercar: [
        { name: 'Toyota Racing (GR010)', engine: 'V6 Biturbo Hybrid', hp: 670, weight: 1040, handling: 98, reliability: 95 },
        { name: 'Ferrari AF Corse (499P)', engine: 'V6 3.0L Turbo Hybrid', hp: 680, weight: 1040, handling: 99, reliability: 92 },
        { name: 'Genesis Magma Racing (GMR-001)', engine: 'Genesis Hybrid Prototype', hp: 675, weight: 1050, handling: 94, reliability: 88 },
        { name: 'Cadillac Hertz Jota (V-Series.R)', engine: 'V8 5.5L Atmos Hybrid', hp: 670, weight: 1035, handling: 95, reliability: 94 },
        { name: 'BMW M Team WRT (M Hybrid V8)', engine: 'V8 Turbo Hybrid', hp: 675, weight: 1045, handling: 96, reliability: 91 },
        { name: 'Alpine Endurance (A424)', engine: 'V6 3.4L Turbo', hp: 670, weight: 1040, handling: 93, reliability: 85 },
        { name: 'Aston Martin Thor (Valkyrie)', engine: 'V12 Atmos', hp: 690, weight: 1060, handling: 97, reliability: 80 },
        { name: 'Peugeot TotalEnergies (9X8)', engine: 'V6 Turbo Hybrid (Wingless)', hp: 670, weight: 1045, handling: 92, reliability: 90 }
    ],
    lmgt3: [
        { name: 'Manthey Racing (Porsche 911 GT3 R)', engine: 'Flat-6 4.2L', hp: 550, weight: 1250, handling: 94, reliability: 96 },
        { name: 'Vista AF Corse (Ferrari 296 GT3)', engine: 'V6 3.0L Turbo', hp: 560, weight: 1260, handling: 95, reliability: 92 },
        { name: 'Garage 59 (McLaren 720S Evo)', engine: 'V8 4.0L Turbo', hp: 555, weight: 1240, handling: 96, reliability: 88 },
        { name: 'Heart of Racing (Aston Martin Vantage)', engine: 'V8 4.0L Turbo', hp: 550, weight: 1270, handling: 92, reliability: 93 },
        { name: 'Team WRT (BMW M4 GT3)', engine: 'Straight-6 3.0L Turbo', hp: 565, weight: 1290, handling: 91, reliability: 95 },
        { name: 'TF Sport (Corvette Z06 GT3.R)', engine: 'V8 5.5L Atmos', hp: 560, weight: 1260, handling: 93, reliability: 94 },
        { name: 'Ford Performance (Mustang GT3)', engine: 'V8 5.4L Atmos', hp: 550, weight: 1300, handling: 89, reliability: 91 },
        { name: 'Iron Dames (Lamborghini Huracán)', engine: 'V10 5.2L Atmos', hp: 555, weight: 1270, handling: 92, reliability: 90 }
    ],
    megacar: [
        { name: 'Koenigsegg Apex Phantom (Jesko R-GT)', engine: '5.0L V8 Twin-Turbo Hybrid', hp: 1800, weight: 1200, handling: 98, tech: 'Aero-Morphing Wings' },
        { name: 'Bugatti Bolide-X (W16 Centurion)', engine: '8.0L Quad-Turbo W16', hp: 2000, weight: 1550, handling: 92, tech: 'Active Cooling Plasma' },
        { name: 'Rimac Voltage Legion (Nevera Stormbringer)', engine: 'Quad-Motor Electric', hp: 1914, weight: 1750, handling: 99, tech: 'Torque Vectoring AI' },
        { name: 'Pagani Renaissance (Huayra Epitome-R)', engine: 'V12 Biturbo Hybrid', hp: 1400, weight: 850, handling: 97, tech: 'Carbo-Titanium Monocoque' },
        { name: 'Ferrari Corse Megafoglio (F200)', engine: '3.0L V6 Hybrid (F1 Derived)', hp: 1500, weight: 1080, handling: 96, tech: 'E-Diff Kinetic (Push-to-Pass)' },
        { name: 'Lotus Type-M Zero (Evija Black Arrow)', engine: 'Full Electric Hyper-Drive', hp: 2011, weight: 1450, handling: 98, tech: 'Ground Effect Venturi' },
        { name: 'Lamborghini Squadra Toro (Revuelto Megaworks)', engine: '6.5L V12 + Quad-Motor', hp: 1650, weight: 1350, handling: 95, tech: 'ALA 3.0 Active Aero' },
        { name: 'Mercedes-AMG Silver Arrow (ONE Extreme)', engine: '1.6L V6 Turbo Hybrid', hp: 1450, weight: 1050, handling: 99, tech: 'Hypersonic Recovery System' },
        { name: 'McLaren Woking Speedtail (Solus Apex)', engine: '5.2L V10 High-Rev (11k RPM)', hp: 1380, weight: 920, handling: 96, tech: 'Sliding Canopy Aero' },
        { name: 'Zenvo Aurora (Supernova)', engine: '6.6L Quad-Turbo V12 Hybrid', hp: 1850, weight: 1280, handling: 94, tech: 'Centripetal Wing' }
    ]
};

window.OPPONENTS_DB = OPPONENTS_DB;
