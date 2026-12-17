export const money = (value) => new Intl.NumberFormat('en-JO', { style: 'currency', currency: 'JOD' }).format(Number(value || 0));
