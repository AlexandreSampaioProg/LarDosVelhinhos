export const shorthands = undefined;

export const up = (pgm) => {
  // As fotos passam a ficar dentro do banco (o disco do Render grátis é apagado ao reiniciar)
  pgm.addColumns('item_imagem', {
    thumb: { type: 'bytea' },
    medio: { type: 'bytea' },
  });
  // O nome do arquivo no disco deixa de ser usado
  pgm.alterColumn('item_imagem', 'arquivo', { notNull: false });
};

export const down = (pgm) => {
  pgm.dropColumns('item_imagem', ['thumb', 'medio']);
  pgm.alterColumn('item_imagem', 'arquivo', { notNull: true });
};
