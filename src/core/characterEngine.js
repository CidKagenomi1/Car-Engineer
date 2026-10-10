/**
 * Character Engine - Evaluates Car Character from 6 Fundamental Variables
 * Integrates VehiclePhysics for lightweight mathematical vehicle dynamics
 * Car Engineer: Character Tuning Foundation
 */

import { VehiclePhysics } from '../physics/vehiclePhysics.js';

export class CharacterEngine {
    /**
     * Menganalisis konfigurasi mobil dan mengembalikan profil karakter dinamis
     * @param {Object} car - Objek konfigurasi mobil (sesuai DEFAULT_CAR_CONFIG)
     * @returns {Object} Profil karakter lengkap bersumber dari kalkulasi fisika
     */
    static evaluate(car) {
        const { chassis, powertrain, drivetrain, suspension, tires, controlSystem } = car;

        // 1. Eksekusi Perhitungan Fisika Matematika
        const physics = VehiclePhysics.calculateDynamics(car);

        // 2. Handling Balance (Understeer < 0, Netral = 0, Oversteer > 0)
        // Diambil langsung dari Understeer Gradient (K_us dalam deg/G)
        // K_us positif = Understeer (diberi nilai negatif untuk balance index)
        // K_us negatif = Oversteer (diberi nilai positif untuk balance index)
        const kus = physics.lateralTires.understeerGradientDegG;
        // Skalakan K_us (-4 s/d +4 deg/G) menjadi -100 s/d +100 index
        let balanceScore = Math.round(-kus * 25);
        balanceScore = Math.max(-100, Math.min(100, balanceScore));

        // 3. Turn-in Agility (0 - 100)
        // Dipengaruhi oleh frekuensi per depan, kekakuan torsional sasis, dan lateral grip
        let agilityScore = 40;
        agilityScore += (physics.suspensionFrequencies.frontHz - 1.2) * 25; // Frekuensi per depan lebih tinggi = respons cepat
        agilityScore += (chassis.torsionalRigidityKnmDeg - 20) * 0.6;
        agilityScore += (physics.lateralTires.maxLateralG - 0.9) * 35;
        agilityScore -= (chassis.wheelbaseMm - 2400) * 0.03; // Wheelbase pendek menambah kelincahan
        if (controlSystem.steeringFeel === 'analog-raw') agilityScore += 8;
        agilityScore = Math.max(0, Math.min(100, Math.round(agilityScore)));

        // 4. Power Drama & Delivery Sensation (0 - 100)
        let dramaScore = 30;
        dramaScore += (physics.performance.powerToWeightHPPerTon - 200) * 0.12;
        dramaScore += (powertrain.torqueNm / (powertrain.powerHP || 1) - 1.0) * 25;
        if (powertrain.aspiration === 'twin-turbo' || powertrain.aspiration === 'turbo') {
            dramaScore += (powertrain.boostLagPct * 0.3);
        }
        dramaScore += (powertrain.throttleResponse - 50) * 0.25;
        dramaScore = Math.max(0, Math.min(100, Math.round(dramaScore)));

        // 5. Traction & Launch Readiness (0 - 100)
        let tractionScore = Math.round((2.0 / Math.max(1.8, physics.performance.time0to100Sec)) * 100);
        if (drivetrain.driveType === 'awd') tractionScore = Math.min(100, tractionScore + 15);
        tractionScore = Math.max(0, Math.min(100, tractionScore));

        // 6. Breakaway & Drift Predictability (0 - 100)
        let predictabilityScore = 60;
        if (tires.breakawayType === 'progressive') predictabilityScore += 20;
        else if (tires.breakawayType === 'sharp-snap') predictabilityScore -= 25;
        predictabilityScore += (chassis.wheelbaseMm - 2400) * 0.025;
        if (controlSystem.escActive) predictabilityScore += 15;
        predictabilityScore = Math.max(0, Math.min(100, Math.round(predictabilityScore)));

        // 7. Mechanical Purity vs Electronic Assistance (0 - 100%)
        let purityScore = 100;
        if (controlSystem.absActive) purityScore -= 20;
        if (controlSystem.tcsActive) purityScore -= 30;
        if (controlSystem.escActive) purityScore -= 35;
        if (controlSystem.torqueVectoringActive) purityScore -= 15;
        purityScore = Math.max(0, Math.min(100, purityScore));

        // 8. Tentukan Archetype / Nama Karakter Mobil
        const archetype = this.determineArchetype({
            balanceScore,
            agilityScore,
            dramaScore,
            tractionScore,
            purityScore,
            drivetrain,
            powertrain,
            physics
        });

        return {
            physics, // Objek fisika murni terlampir lengkap
            summary: {
                powerHP: powertrain.powerHP,
                powerKW: physics.performance.powerKW,
                torqueNm: powertrain.torqueNm,
                weightKg: chassis.weightKg,
                powerToWeightHPPerTon: physics.performance.powerToWeightHPPerTon,
                drivetrainDescription: this.describeDrivetrain(drivetrain),
                time0to100Sec: physics.performance.time0to100Sec,
                maxLateralG: physics.lateralTires.maxLateralG,
                understeerGradientDegG: kus
            },
            radar: {
                agility: agilityScore,               // 0-100 (Kelincahan Masuk Tikungan)
                balance: balanceScore,               // -100 Understeer s/d +100 Oversteer
                powerDrama: dramaScore,              // 0-100 (Karakter Ledakan Tenaga)
                traction: tractionScore,             // 0-100 (Traksi Peluncuran)
                controllability: predictabilityScore,// 0-100 (Kemudahan Mengontrol Limit)
                analogPurity: purityScore            // 0-100% (Kemurnian Mekanikal)
            },
            archetype: archetype.title,
            personalityQuote: archetype.quote,
            handlingVerdict: this.getHandlingVerdict(balanceScore, kus),
            behaviorBreakdown: this.getBehaviorBreakdown(car, balanceScore, agilityScore, physics)
        };
    }

    static describeDrivetrain(dt) {
        if (dt.driveType === 'awd') return `AWD (${dt.awdFrontSplitPct}:${100 - dt.awdFrontSplitPct} Split)`;
        if (dt.driveType === 'rwd') return `RWD (Rear-Wheel Drive)`;
        return `FWD (Front-Wheel Drive)`;
    }

    static getHandlingVerdict(balance, kus) {
        const kusFormatted = (kus > 0 ? `+${kus.toFixed(1)}` : `${kus.toFixed(1)}`) + '°/G';
        if (balance <= -40) return `Heavy Understeer [${kusFormatted}] (Moncong menolak belok, stabil untuk jalur lurus)`;
        if (balance < -10) return `Mild Understeer [${kusFormatted}] (Stabil saat masuk tikungan, cenderung melebar jika dipaksa)`;
        if (balance >= -10 && balance <= 10) return `Neutral & Precise [${kusFormatted}] (Rotasi sempurna, keempat ban mencapai batas grip bersamaan)`;
        if (balance > 10 && balance <= 40) return `Playful Oversteer [${kusFormatted}] (Ekor mudah diajak rotasi, lincah keluar tikungan)`;
        return `Tail-Happy / Drift Weapon [${kusFormatted}] (Ekor mobil meluncur ke samping, butuh kontrol kemudi aktif)`;
    }

    static determineArchetype(data) {
        const { balanceScore, agilityScore, dramaScore, tractionScore, purityScore, drivetrain, powertrain, physics } = data;

        // Tail-Happy Drift Monster
        if (drivetrain.driveType === 'rwd' && balanceScore > 35 && purityScore >= 60) {
            return {
                title: 'Tail-Happy Drift Weapon',
                quote: '“Mobil ini tidak ingin jalan lurus. Begitu pedal gas disentuh di tikungan, ekornya menari anggun dengan sudut penuh asap ban.”'
            };
        }

        // AWD Catapult Grip Hunter
        if (drivetrain.driveType === 'awd' && tractionScore >= 75 && Math.abs(balanceScore) < 30) {
            return {
                title: 'Catapult AWD Grip Monster',
                quote: '“Traksi tidak pernah putus. Tenaga 4 roda menancap ke aspal dan melontarkan mobil keluar tikungan tanpa ragu.”'
            };
        }

        // Pure Analog Widowmaker
        if (purityScore >= 85 && powertrain.powerHP >= 550 && balanceScore > 10) {
            return {
                title: 'Pure Analog Widowmaker',
                quote: '“Tanpa asistensi elektronik, tanpa kompromi. Tenaga brutal langsung ke aspal—mobil untuk pembalap berdarah dingin.”'
            };
        }

        // Touge Apex Hunter
        if (agilityScore >= 75 && Math.abs(balanceScore) < 25) {
            return {
                title: 'Touge Apex Hunter',
                quote: '“Sangat lincah dan berbelok seperti membaca pikiran pengemudi. Pisau bedah yang memotong tikungan pegunungan dengan presisi tinggi.”'
            };
        }

        // High-Speed Autobahn Cruiser
        if (powertrain.powerHP >= 480 && balanceScore < -10 && physics.rollDynamics.rollGradientDegG < 2.5) {
            return {
                title: 'Autobahn High-Speed Cruiser',
                quote: '“Moncong mantap, bodi tenang di kecepatan tinggi. Dirancang untuk menelan jarak ratusan kilometer dengan kestabilan baja.”'
            };
        }

        // Balanced Street Athlete
        return {
            title: 'Balanced Street Athlete',
            quote: '“Keseimbangan alami antara kepatuhan sasis, respons mesin, dan kenyamanan kendali harian.”'
        };
    }

    static getBehaviorBreakdown(car, balance, agility, physics) {
        const rollDeg = physics.rollDynamics.rollGradientDegG.toFixed(1);
        const latG = physics.lateralTires.maxLateralG.toFixed(2);
        const freqF = physics.suspensionFrequencies.frontHz.toFixed(1);

        return [
            {
                phase: 'Turn-in (Masuk Tikungan)',
                behavior: agility > 70 
                    ? `Moncong menggigit tajam (${freqF} Hz front rate) dengan respons bodi instan tanpa jeda.`
                    : (agility < 40 ? 'Moncong lambat merespons, bodi butuh waktu untuk bersandar pada suspensi luar.' : 'Respons belok wajar dan mudah diprediksi.')
            },
            {
                phase: 'Apex & Body Roll',
                behavior: `Kemiringan bodi terkontrol pada ${rollDeg}° per lateral G dengan batas grip maksimum mencapai ${latG} G.`
            },
            {
                phase: 'Corner Exit (Keluar Tikungan)',
                behavior: car.drivetrain.driveType === 'awd'
                    ? `Diferensial membagi torsi (${car.drivetrain.awdFrontSplitPct}% Depan), menarik mobil melesat dengan estimasi 0-100 dalam ${physics.performance.time0to100Sec} detik.`
                    : (car.drivetrain.driveType === 'rwd' && balance > 30 
                        ? 'Pedal gas memicu lonjakan torsi yang langsung menggeser roda belakang ke sudut drift.' 
                        : 'Penyaluran tenaga stabil dan aman sesuai traksi ban.')
            }
        ];
    }
}
