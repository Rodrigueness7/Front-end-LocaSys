// O PDF abre em outra aba e lê o relatório daqui.
// sections: [{ title, columns: [{ name, width, isNumber }], rows: [[...]], total: [...] }]
export default function openFinancialPdf(report) {
    sessionStorage.setItem('financialReport', JSON.stringify(report))
    window.open('/financial/pdf')
}
