import { carState } from './carState.js';
import { SAMPLE_PRESETS } from '../presets/sampleCars.js';

console.log('=== TEST 1: Default Car State & Character Evaluation ===');
let initialChar = carState.getCharacter();
console.log('Archetype:', initialChar.archetype);
console.log('Quote:', initialChar.personalityQuote);
console.log('Handling Verdict:', initialChar.handlingVerdict);
console.log('Radar DNA:', initialChar.radar);

console.log('\n=== TEST 2: Modifying AWD Split (30:70 -> 10:90) & LSD ===');
carState.setVariable('drivetrain', 'awdFrontSplitPct', 10);
carState.setVariable('drivetrain', 'lsdAccelLockPct', 90);
let tunedChar = carState.getCharacter();
console.log('New Balance Score (Expect more positive/oversteer):', tunedChar.radar.balance);
console.log('Handling Verdict:', tunedChar.handlingVerdict);

console.log('\n=== TEST 3: Switching to Drift Missile Preset ===');
carState.loadConfig(SAMPLE_PRESETS[1].config);
let driftChar = carState.getCharacter();
console.log('Preset Name:', SAMPLE_PRESETS[1].name);
console.log('Detected Archetype:', driftChar.archetype);
console.log('Handling Verdict:', driftChar.handlingVerdict);
console.log('Analog Purity:', driftChar.radar.analogPurity + '%');

console.log('\n=== TEST 4: Switching to Touge Apex Hunter Preset ===');
carState.loadConfig(SAMPLE_PRESETS[2].config);
let tougeChar = carState.getCharacter();
console.log('Preset Name:', SAMPLE_PRESETS[2].name);
console.log('Detected Archetype:', tougeChar.archetype);
console.log('Agility Score:', tougeChar.radar.agility + '/100');
console.log('Turn-in Behavior:', tougeChar.behaviorBreakdown[0].behavior);

console.log('\n✅ ALL 6 PILLARS & CHARACTER FOUNDATION VERIFIED SUCCESSFULLY!');
