const formatoDataHora = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const formatoData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const formatoKg = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatarDataHora(valor) {
  return valor ? formatoDataHora.format(new Date(valor)) : '—';
}

export function formatarData(valor) {
  return valor ? formatoData.format(new Date(valor)) : '—';
}

export function formatarKg(valor) {
  return `${formatoKg.format(Number(valor) || 0)} kg`;
}
