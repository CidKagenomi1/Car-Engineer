/**
 * Car Configuration Structure
 */

const DEFAULT_CONFIG = {
    engine: {
        type: '',
        cylinders: 0,
        bore: 86,
        stroke: 86,
        cr: 10,
        material: 'cast-aluminum',
        camshaft: 'dohc',
        valves: 4,
        vvt: true,
        redline: 8000,
        wankelPorting: 'stock',
        fuel: 'efi-port',
        aspiration: 'na',
        exhaustHeader: 'short-tube',
        exhaustLayout: 'dual',
        exhaustCat: 'high-flow'
    },
    hybrid: {
        type: 'none',
        motor: 'single',
        topology: 'radial',
        core: 'pmsm',
        battery: 'li-ion',
        powerKW: 0
    },
    undercarriage: {
        drive: 'rwd',
        transmission: 'mt',
        gears: 6,
        damper: 'twin-tube',
        adaptive: false,
        progressive: false,
        polyurethane: false,
        steering: 'eps',
        vgrs: false,
        steer4ws: false,
        brakes: 'disc',
        abs: true,
        regen: false,
        aeb: false
    },
    exterior: {
        chassis: 'unibody',
        body: 'steel',
        aeroFront: 'none',
        aeroRear: 'none',
        aeroUnder: 'exposed'
    },
    results: {
        cc: 0,
        weight: 0,
        hp: 0,
        torque: 0,
        handling: 0,
        comfort: 0,
        safety: 0,
        downforce: 0,
        drag: 0.30,
        reliability: 100
    }
};

window.DEFAULT_CONFIG = DEFAULT_CONFIG;
