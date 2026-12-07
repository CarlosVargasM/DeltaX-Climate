import { label, number } from './csv.mjs';

export function analyze(input) {
    const groups = new Map();
    const unique = new Set();
    input.forEach((row, i) => {
        const fields = ['estacion', 'variable', 'unidad', 'modelo'].map(key => label(row, key, i));
        const key = JSON.stringify(fields);
        const date = label(row, 'fecha', i);
        const observationKey = JSON.stringify([...fields, date]);
        if (unique.has(observationKey)) throw new Error('Par repetido en el registro ' + (i + 1));
        unique.add(observationKey);
        const error = number(row, 'predicho', i, { min: -Infinity }) -
            number(row, 'observado', i, { min: -Infinity });
        const group = groups.get(key) ?? { fields, dates: [], absolute: 0, squared: 0, bias: 0, sources: new Set() };
        group.dates.push(date);
        group.absolute += Math.abs(error);
        group.squared += error ** 2;
        group.bias += error;
        group.sources.add(label(row, 'fuente', i));
        groups.set(key, group);
    });
    const rows = [...groups.values()].map(({ fields, dates, absolute, squared, bias, sources }) => {
        const count = dates.length;
        dates.sort();
        return [...fields, count, dates.join(' / '), absolute / count, Math.sqrt(squared / count),
            bias / count, [...sources].join(', ')];
    });
    return {
        columns: ['Estación', 'Variable', 'Unidad', 'Modelo', 'Pares', 'Fechas evaluadas',
            'Error absoluto medio', 'Raíz del error cuadrático medio', 'Sesgo', 'Fuentes'],
        rows, summary: input.length + ' pares observación–predicción',
    };
}
