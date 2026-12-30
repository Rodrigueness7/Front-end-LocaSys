export const formatMoney = (value) => Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// "1.234,56" vira 1234.56
export const parseMoney = (text) => parseFloat(text.replace(/\./g, '').replace(',', '.'))
