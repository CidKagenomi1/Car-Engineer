/**
 * Lightweight Mathematical Vehicle Dynamics Physics Engine
 * Based on fundamentals from Milliken & Gillespie Vehicle Dynamics
 * Car Engineer: Character Tuning Foundation
 */

export class VehiclePhysics {
    /**
     * Hitung metrik fisika dinamika lengkap untuk mobil
     * @param {Object} car - Konfigurasi mobil 6 pilar
     * @returns {Object} Hasil perhitungan fisika murni
     */
    static calculateDynamics(car) {
        const { chassis, powertrain, drivetrain, suspension, tires, controlSystem } = car;

        // 1. MASSA & DISTRIBUSI BEBAN (STATIC LOAD DISTRIBUTION)
        const mTotal = chassis.weightKg;
        const g = 9.80665; // m/s^2
        const frontWeightRatio = chassis.weightDistributionFront / 100;
        const rearWeightRatio = 1 - frontWeightRatio;

        const mFront = mTotal * frontWeightRatio;
        const mRear = mTotal * rearWeightRatio;
        const mCornerFront = mFront / 2;
        const mCornerRear = mRear / 2;

        const wFrontN = mFront * g;
        const wRearN = mRear * g;

        const wheelbaseM = chassis.wheelbaseMm / 1000;
        const trackFrontM = chassis.trackWidthFrontMm / 1000;
        const trackRearM = chassis.trackWidthRearMm / 1000;
        const trackAvgM = (trackFrontM + trackRearM) / 2;
        const hCgM = chassis.centerOfGravityHeightMm / 1000;

        // 2. SUSPENSION FREQUENCIES & DAMPING RATIOS
        const kSpringFrontNm = suspension.springRateFrontNmm * 1000;
        const kSpringRearNm = suspension.springRateRearNmm * 1000;

        const freqFrontHz = (1 / (2 * Math.PI)) * Math.sqrt(kSpringFrontNm / mCornerFront);
        const freqRearHz = (1 / (2 * Math.PI)) * Math.sqrt(kSpringRearNm / mCornerRear);
        const flatRideRatio = freqRearHz / (freqFrontHz || 1);

        const cCritFront = 2 * Math.sqrt(kSpringFrontNm * mCornerFront);
        const cCritRear = 2 * Math.sqrt(kSpringRearNm * mCornerRear);

        const dampingRatioReboundFront = suspension.reboundFrontNms / cCritFront;
        const dampingRatioReboundRear = suspension.reboundRearNms / cCritRear;
        const dampingRatioBumpFront = suspension.compressionFrontNms / cCritFront;
        const dampingRatioBumpRear = suspension.compressionRearNms / cCritRear;

        // 3. ROLL STIFFNESS & ROLL GRADIENT
        const kRollSpringFront = 0.5 * kSpringFrontNm * Math.pow(trackFrontM, 2);
        const kRollSpringRear = 0.5 * kSpringRearNm * Math.pow(trackRearM, 2);

        const kRollArbFront = suspension.antiRollBarFrontNmm * 1000 * Math.pow(trackFrontM, 2) * 0.5;
        const kRollArbRear = suspension.antiRollBarRearNmm * 1000 * Math.pow(trackRearM, 2) * 0.5;

        const kRollTotalFront = kRollSpringFront + kRollArbFront;
        const kRollTotalRear = kRollSpringRear + kRollArbRear;
        const kRollTotal = kRollTotalFront + kRollTotalRear;

        const rollStiffnessFrontPct = (kRollTotalFront / (kRollTotal || 1)) * 100;
        const rollGradientDegG = ((mTotal * g * hCgM) / (kRollTotal || 1)) * (180 / Math.PI);

        // 4. TIRE CORNERING STIFFNESS & GRIP
        const compoundMuMap = {
            'eco': 0.82,
            'street-touring': 0.95,
            'performance-sport': 1.12,
            'semi-slick': 1.34,
            'full-slick': 1.58,
            'drift-hard': 0.75
        };
        const baseMu = compoundMuMap[tires.compound] || 1.0;

        const pressureFactorF = 1 - Math.abs(tires.pressureFrontPsi - 32) * 0.008;
        const pressureFactorR = 1 - Math.abs(tires.pressureRearPsi - 30) * 0.008;

        const camberBenefitF = Math.min(0.08, Math.abs(suspension.camberFrontDeg) * 0.025);
        const camberBenefitR = Math.min(0.06, Math.abs(suspension.camberRearDeg) * 0.02);

        const muFrontEffective = baseMu * pressureFactorF * (1 + camberBenefitF);
        const muRearEffective = baseMu * pressureFactorR * (1 + camberBenefitR);

        const cAlphaFront = (tires.widthFrontMm / 245) * 65000 * muFrontEffective;
        const cAlphaRear = (tires.widthRearMm / 245) * 65000 * muRearEffective;

        // 5. UNDERSTEER GRADIENT (K_us dalam deg/G)
        const kUsTire = ((wFrontN / cAlphaFront) - (wRearN / cAlphaRear)) * (180 / Math.PI);
        const kUsRollStiffness = (rollStiffnessFrontPct - 50) * 0.12;

        let kUsDrivetrain = 0;
        if (drivetrain.driveType === 'fwd') {
            kUsDrivetrain += 1.8 + (drivetrain.lsdAccelLockPct * 0.015);
        } else if (drivetrain.driveType === 'rwd') {
            kUsDrivetrain -= 1.4 + (drivetrain.lsdAccelLockPct * 0.035);
        } else if (drivetrain.driveType === 'awd') {
            const rearTorqueRatio = (100 - drivetrain.awdFrontSplitPct) / 100;
            kUsDrivetrain += (0.5 - rearTorqueRatio) * 3.0;
            if (controlSystem.torqueVectoringActive) {
                kUsDrivetrain -= (controlSystem.torqueVectoringBiasPct * 0.02);
            }
        }

        const understeerGradientDegG = kUsTire + kUsRollStiffness + kUsDrivetrain;

        // 6. MAX LATERAL ACCELERATION (G-FORCE)
        const rollGripLoss = Math.min(0.12, rollGradientDegG * 0.018);
        const maxLateralG = Math.max(0.6, (baseMu * 0.95 + (camberBenefitF + camberBenefitR) / 2) * (1 - rollGripLoss));

        // 7. LAUNCH & 0-100 KM/H TRACTION ESTIMATE
        const powerWatts = powertrain.powerHP * 745.7;
        const powerToWeightWKg = powerWatts / mTotal;

        let launchTractionMu = baseMu;
        if (drivetrain.driveType === 'awd') {
            launchTractionMu *= 1.35;
        } else if (drivetrain.driveType === 'rwd') {
            launchTractionMu *= 1.05;
        } else {
            launchTractionMu *= 0.85;
        }

        if (controlSystem.tcsActive) launchTractionMu *= 1.05;

        const accelLimitG = Math.min(launchTractionMu, powerToWeightWKg / 250);
        let time0to100Sec = 27.78 / (Math.max(0.2, accelLimitG) * g);
        
        if (powertrain.boostLagPct > 0) time0to100Sec += (powertrain.boostLagPct * 0.008);
        if (drivetrain.transmissionType === 'manual') time0to100Sec += 0.3;
        else if (drivetrain.transmissionType === 'dual-clutch') time0to100Sec += 0.08;

        time0to100Sec = Math.max(1.8, Math.round(time0to100Sec * 100) / 100);

        // 8. 100-0 KM/H BRAKING DYNAMICS
        const absEfficiency = controlSystem.absActive ? (0.93 - (controlSystem.absAggressiveness - 3) * 0.01) : 0.80;
        const maxBrakingDecelG = Math.max(0.6, baseMu * absEfficiency);
        const brakingDistanceM = Math.round((Math.pow(27.78, 2) / (2 * maxBrakingDecelG * g)) * 10) / 10;
        const brakingTimeSec = Math.round((27.78 / (maxBrakingDecelG * g)) * 100) / 100;
        const loadTransferFrontBrakingKg = Math.round((mTotal * maxBrakingDecelG * hCgM) / wheelbaseM);
        const frontAxleBrakingLoadPct = Math.round(((mFront + loadTransferFrontBrakingKg) / mTotal) * 100);

        // 9. MULTI-SURFACE DRIVING ENVELOPE (ASPHALT, WET/RAIN, GRAVEL, INCLINE/HIKE)
        // A. Wet / Rain Surface
        const wetCompoundPenalty = (tires.compound === 'semi-slick' || tires.compound === 'full-slick') ? 0.50 : 0.72;
        const wetMu = baseMu * wetCompoundPenalty;
        let wetTractionScore = 50;
        if (drivetrain.driveType === 'awd') wetTractionScore += 30;
        else if (drivetrain.driveType === 'rwd') wetTractionScore -= 10;
        if (controlSystem.tcsActive) wetTractionScore += 15;
        if (controlSystem.escActive) wetTractionScore += 15;
        const wetBrakingDistanceM = Math.round((Math.pow(27.78, 2) / (2 * Math.max(0.35, wetMu * absEfficiency) * g)) * 10) / 10;

        // B. Gravel / Loose Surface
        // Suspensi empuk + preload pas lebih tahan gundukan kerikil; suspensi kaku trek balap mental
        const suspensionGravelCompliance = Math.max(0.4, 1.2 - (suspension.springRateFrontNmm / 180));
        let gravelScore = 40;
        if (drivetrain.driveType === 'awd') gravelScore += 35;
        if (drivetrain.lsdAccelLockPct > 60) gravelScore += 15; // LSD mengunci roda tanah
        gravelScore += (suspension.preloadFrontMm + suspension.preloadRearMm) * 0.4; // Ground clearance
        gravelScore *= suspensionGravelCompliance;
        gravelScore = Math.max(10, Math.min(100, Math.round(gravelScore)));

        // C. Steep Incline / Hike (Tanjakan 20% / 11.5 derajat)
        const inclineGravityForceN = mTotal * g * Math.sin(11.5 * Math.PI / 180);
        const torqueAtWheelsNm = powertrain.torqueNm * drivetrain.finalDriveRatio * 3.5; // Gear 1
        const tireRadiusM = (tires.rimSizeInch * 0.0254 / 2) + ((tires.widthRearMm * (tires.aspectRatioRear / 100)) / 1000);
        const tractiveForceN = torqueAtWheelsNm / tireRadiusM;
        const hillReserveRatio = tractiveForceN / (inclineGravityForceN || 1);
        
        let hikeScore = Math.min(100, Math.round(hillReserveRatio * 20));
        if (drivetrain.driveType === 'fwd') hikeScore -= 20; // FWD kehilangan beban depan saat menanjak
        if (drivetrain.driveType === 'awd') hikeScore += 15;
        hikeScore = Math.max(10, Math.min(100, hikeScore));

        // D. Dry Asphalt Score
        const dryScore = Math.min(100, Math.round(maxLateralG * 65));

        // 10. THROTTLE RESPONSE & TURBO SPOOL LATENCY
        let throttleLatencyMs = 60; // ms response
        if (powertrain.aspiration === 'electric') throttleLatencyMs = 15;
        else if (powertrain.aspiration === 'na') throttleLatencyMs = 65;
        else if (powertrain.aspiration === 'supercharger') throttleLatencyMs = 85;
        else if (powertrain.aspiration === 'turbo' || powertrain.aspiration === 'twin-turbo') {
            throttleLatencyMs = 90 + Math.round(powertrain.boostLagPct * 7.5);
        }
        throttleLatencyMs -= Math.round((powertrain.throttleResponse - 50) * 0.5);
        throttleLatencyMs = Math.max(15, throttleLatencyMs);

        // Throttle Mapping Curve (10 titik respon pedal)
        const throttlePedalCurve = [];
        for (let p = 0; p <= 100; p += 10) {
            let outputTorquePct = 0;
            if (p > 0) {
                // Non-linear exponent curve berdasarkan throttle response
                const sensitivityExp = 1.6 - (powertrain.throttleResponse / 100) * 0.8;
                outputTorquePct = Math.round(Math.pow(p / 100, sensitivityExp) * 100);
            }
            throttlePedalCurve.push({ pedalPct: p, torquePct: outputTorquePct });
        }

        // 11. G-G FRICTION CIRCLE ELLIPSE (F1-Style Envelope)
        const frictionCirclePoints = [];
        const maxAccelG = Math.round(accelLimitG * 100) / 100;
        const maxBrakeG = Math.round(maxBrakingDecelG * 100) / 100;
        const maxLatG = Math.round(maxLateralG * 100) / 100;

        for (let deg = 0; deg <= 360; deg += 10) {
            const rad = (deg * Math.PI) / 180;
            const xLat = maxLatG * Math.sin(rad);
            const yLong = rad >= 0 && rad <= Math.PI 
                ? maxAccelG * Math.cos(rad) // Akselerasi
                : -maxBrakeG * Math.abs(Math.cos(rad)); // Pengereman (minus)
            frictionCirclePoints.push({
                deg,
                lateralG: Math.round(xLat * 100) / 100,
                longitudinalG: Math.round(yLong * 100) / 100
            });
        }

        // 12. PACEJKA MAGIC FORMULA TIRE MODEL (Fy vs Slip Angle alpha)
        // Fy(alpha) = D * sin(C * atan(B * alpha - E * (B * alpha - atan(B * alpha))))
        const cShape = 1.30;
        let eCurvature = -0.35; // Default progressive
        if (tires.compound === 'semi-slick' || tires.compound === 'full-slick') eCurvature = -0.12; // Sharp breakaway
        else if (tires.compound === 'drift-hard') eCurvature = -0.65; // Wide progressive slide

        const fzFrontN = mCornerFront * g;
        const fzRearN = mCornerRear * g;

        const dPeakFrontN = muFrontEffective * fzFrontN;
        const dPeakRearN = muRearEffective * fzRearN;

        const bStiffFront = cAlphaFront / (cShape * (dPeakFrontN || 1));
        const bStiffRear = cAlphaRear / (cShape * (dPeakRearN || 1));

        const pacejkaSlipPoints = [];
        let peakAlphaFront = 0;
        let peakAlphaRear = 0;
        let maxFyFront = 0;
        let maxFyRear = 0;

        for (let a = 0; a <= 16; a += 0.5) {
            const radA = (a * Math.PI) / 180;
            
            // Front tire
            const bAlphaF = bStiffFront * radA;
            const fyF = dPeakFrontN * Math.sin(cShape * Math.atan(bAlphaF - eCurvature * (bAlphaF - Math.atan(bAlphaF))));
            
            // Rear tire
            const bAlphaR = bStiffRear * radA;
            const fyR = dPeakRearN * Math.sin(cShape * Math.atan(bAlphaR - eCurvature * (bAlphaR - Math.atan(bAlphaR))));

            const roundFyF = Math.round(Math.max(0, fyF));
            const roundFyR = Math.round(Math.max(0, fyR));

            if (roundFyF > maxFyFront) {
                maxFyFront = roundFyF;
                peakAlphaFront = a;
            }
            if (roundFyR > maxFyRear) {
                maxFyRear = roundFyR;
                peakAlphaRear = a;
            }

            pacejkaSlipPoints.push({
                slipAngleDeg: a,
                frontLateralForceN: roundFyF,
                rearLateralForceN: roundFyR
            });
        }

        // 13. 4-CORNER DYNAMIC WEIGHT DISTRIBUTION (FL, FR, RL, RR)
        const deltaWLongBrakeKg = (mTotal * maxBrakingDecelG * hCgM) / wheelbaseM;
        const rollStiffRatioFront = rollStiffnessFrontPct / 100;
        const deltaWLatFront1GKg = ((mTotal * 1.0 * hCgM) / trackFrontM) * rollStiffRatioFront;
        const deltaWLatRear1GKg = ((mTotal * 1.0 * hCgM) / trackRearM) * (1 - rollStiffRatioFront);

        const cornerWeights = {
            static: {
                flKg: Math.round(mCornerFront),
                frKg: Math.round(mCornerFront),
                rlKg: Math.round(mCornerRear),
                rrKg: Math.round(mCornerRear)
            },
            braking100To0: {
                flKg: Math.round((mFront + deltaWLongBrakeKg) / 2),
                frKg: Math.round((mFront + deltaWLongBrakeKg) / 2),
                rlKg: Math.max(0, Math.round((mRear - deltaWLongBrakeKg) / 2)),
                rrKg: Math.max(0, Math.round((mRear - deltaWLongBrakeKg) / 2))
            },
            cornering1GLat: {
                flOutsideKg: Math.round(mCornerFront + deltaWLatFront1GKg),
                frInsideKg: Math.max(0, Math.round(mCornerFront - deltaWLatFront1GKg)),
                rlOutsideKg: Math.round(mCornerRear + deltaWLatRear1GKg),
                rrInsideKg: Math.max(0, Math.round(mCornerRear - deltaWLatRear1GKg))
            }
        };

        // 14. RACE ENGINEER TECHNICAL INSIGHTS
        const engineerNotes = [];
        if (peakAlphaFront < peakAlphaRear) {
            engineerNotes.push({
                system: 'Slip Angle Trajectory',
                status: 'Understeer Safe Bias',
                note: `Ban depan mencapai puncak cengkeraman lebih awal (${peakAlphaFront}° vs ${peakAlphaRear}° belakang). Mobil aman dari oversteer mendadak, namun membutuhkan koreksi sudut setir lebih besar pada kecepatan tinggi.`
            });
        } else if (peakAlphaFront > peakAlphaRear) {
            engineerNotes.push({
                system: 'Slip Angle Trajectory',
                status: 'Rotation / Oversteer Bias',
                note: `Ban belakang mencapai batas cengkeraman lebih cepat (${peakAlphaRear}° vs ${peakAlphaFront}° depan). Karakter mobil sangat responsif dan mudah membuang pantat (rotasi cepat) saat transisi arah.`
            });
        } else {
            engineerNotes.push({
                system: 'Slip Angle Trajectory',
                status: 'Neutral Synchronized',
                note: `Batas slip angle depan dan belakang sinkron di ${peakAlphaFront}°. Keseimbangan grip optimal di apeks tikungan.`
            });
        }

        if (flatRideRatio >= 1.05 && flatRideRatio <= 1.25) {
            engineerNotes.push({
                system: 'Chassis Platform Pitch',
                status: 'Compliant Flat-Ride',
                note: `Rasio frekuensi suspensi belakang ${flatRideRatio}x lebih tinggi dibanding depan. Fenomena pitching bodi diredam secara alami saat melibas bump permukaan aspal.`
            });
        } else if (flatRideRatio < 1.05) {
            engineerNotes.push({
                system: 'Chassis Platform Pitch',
                status: 'Rear Pitch Lag',
                note: `Suspensi belakang terlalu empuk relatif terhadap depan (${flatRideRatio}x). Bodi mobil berisiko mengayun ke belakang setelah melewati gundukan.`
            });
        } else {
            engineerNotes.push({
                system: 'Chassis Platform Pitch',
                status: 'Overly Stiff Rear',
                note: `Suspensi belakang sangat kaku (${flatRideRatio}x). Menghasilkan transfer bobot ke depan yang sangat agresif saat deselerasi, meningkatkan turn-in namun mengorbankan stabilitas traksi belakang.`
            });
        }

        const breakawayText = (tires.compound === 'semi-slick' || tires.compound === 'full-slick')
            ? 'Snap / Abrupt (Presisi tinggi)'
            : 'Progressive (Transisi terkendali)';
        engineerNotes.push({
            system: 'Tire Breakaway Dynamics',
            status: `${tires.compound.toUpperCase()}`,
            note: `Kompon ban menghasilkan pelepasan traksi bertipe ${breakawayText}. Roll gradient bodi mobil ${Math.round(rollGradientDegG * 100) / 100}°/G.`
        });

        return {
            mass: {
                totalKg: mTotal,
                frontKg: Math.round(mFront),
                rearKg: Math.round(mRear),
                cornerWeightFrontKg: Math.round(mCornerFront),
                cornerWeightRearKg: Math.round(mCornerRear)
            },
            suspensionFrequencies: {
                frontHz: Math.round(freqFrontHz * 100) / 100,
                rearHz: Math.round(freqRearHz * 100) / 100,
                flatRideRatio: Math.round(flatRideRatio * 100) / 100,
                isFlatRideCompliant: flatRideRatio >= 1.05 && flatRideRatio <= 1.25,
                dampingRatioFront: Math.round(dampingRatioReboundFront * 100) / 100,
                dampingRatioRear: Math.round(dampingRatioReboundRear * 100) / 100
            },
            rollDynamics: {
                frontRollStiffnessPct: Math.round(rollStiffnessFrontPct * 10) / 10,
                rearRollStiffnessPct: Math.round((100 - rollStiffnessFrontPct) * 10) / 10,
                rollGradientDegG: Math.round(rollGradientDegG * 100) / 100
            },
            lateralTires: {
                effectiveMuFront: Math.round(muFrontEffective * 100) / 100,
                effectiveMuRear: Math.round(muRearEffective * 100) / 100,
                understeerGradientDegG: Math.round(understeerGradientDegG * 100) / 100,
                maxLateralG: maxLatG
            },
            pacejka: {
                points: pacejkaSlipPoints,
                peakAlphaFront,
                peakAlphaRear,
                maxFyFront,
                maxFyRear,
                eCurvature
            },
            cornerWeights,
            engineerNotes,
            braking: {
                distance100To0M: brakingDistanceM,
                timeSec: brakingTimeSec,
                maxDecelG: maxBrakeG,
                frontAxleLoadPct: frontAxleBrakingLoadPct,
                wetDistanceM: wetBrakingDistanceM
            },
            surfaces: {
                dryAsphaltScore: dryScore,
                wetRainScore: Math.max(10, Math.min(100, wetTractionScore)),
                gravelScore: gravelScore,
                inclineHikeScore: hikeScore
            },
            throttle: {
                latencyMs: throttleLatencyMs,
                pedalCurve: throttlePedalCurve
            },
            frictionCircle: {
                maxAccelG,
                maxBrakeG,
                maxLatG,
                points: frictionCirclePoints
            },
            performance: {
                time0to100Sec,
                powerToWeightHPPerTon: Math.round(powertrain.powerHP / (mTotal / 1000)),
                powerKW: Math.round(powertrain.powerHP * 0.7457)
            }
        };
    }
}
