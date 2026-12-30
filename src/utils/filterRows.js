const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Cada palavra digitada precisa estar em algum dos campos, sem diferenciar maiúsculas nem acentos
const hasText = (row, text, fields) => {
    const content = normalize(fields.map(field => row[field] ?? '').join(' '))
    return normalize(text).split(/\s+/).every(word => content.includes(word))
}

// selected guarda os valores marcados em cada campo: { Filial: ['Centro'] }. Campo sem nada marcado não filtra
const hasSelected = (row, selected, ignored) => Object.entries(selected).every(([field, values]) =>
    field === ignored || values.length === 0 || values.includes(row[field]))

export const filterRows = (rows, { text = '', fields = [], selected = {} }) =>
    rows.filter(row => hasText(row, text, fields) && hasSelected(row, selected))

// Só oferece o que ainda existe com os outros filtros. O que já está marcado continua na lista, para poder desmarcar
export const optionsOf = (rows, selected, field) => [...new Set([
    ...(selected[field] ?? []),
    ...rows.filter(row => hasSelected(row, selected, field)).map(row => row[field])
])].filter(value => value !== '' && value != null).sort((a, b) => a.localeCompare(b, 'pt-BR'))
