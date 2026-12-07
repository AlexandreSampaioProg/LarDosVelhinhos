export const shorthands = undefined;

export const up = (pgm) => {
    pgm.addColumn('item', {
        categoria: { type: 'varchar(30)', notNull: true, default: 'Outros' },
    });
};

export const down = (pgm) => {
    pgm.dropColumn('item', 'categoria');
};
