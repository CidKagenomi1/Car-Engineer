/**
 * Engine Presets & Templates
 */

const ENGINE_PRESETS = {
    'rb26': {
        type: 'inline',
        cylinders: 6,
        bore: 86,
        stroke: 73.7,
        cr: 8.5,
        camshaft: 'dohc',
        valves: 4,
        aspiration: 'turbo-twin',
        redline: 8000
    },
    '2jz': {
        type: 'inline',
        cylinders: 6,
        bore: 86,
        stroke: 86,
        cr: 8.5,
        camshaft: 'dohc',
        valves: 4,
        aspiration: 'turbo-twin',
        redline: 7500
    },
    'k20': {
        type: 'inline',
        cylinders: 4,
        bore: 86,
        stroke: 86,
        cr: 11,
        camshaft: 'dohc',
        valves: 4,
        vvt: true,
        aspiration: 'na',
        redline: 8500
    },
    '13b': {
        type: 'wankel',
        cylinders: 2,
        cr: 9,
        wankelPorting: 'street',
        aspiration: 'turbo-single',
        redline: 9000
    }
};

window.ENGINE_PRESETS = ENGINE_PRESETS;
