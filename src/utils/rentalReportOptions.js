// key é o nome da lista devolvida por rentalReport
const rentalReportOptions = [
    { key: 'comparative', name: 'Planilha completa', description: 'tudo o que a locadora cobrou nessa filial e nesse período.' },
    { key: 'equalValue', name: 'Cobrança correta', description: 'a locadora cobrou o valor esperado, contando os dias de quem entrou ou saiu no mês.' },
    { key: 'divergentValue', name: 'Cobrança com valor diferente', description: 'a locadora cobrou um valor diferente do esperado ou cobrou um equipamento já devolvido.' },
    { key: 'divergentLocal', name: 'No sistema, mas não cobrado', description: 'o equipamento está com a empresa, mas não veio na planilha da locadora.' },
    { key: 'divergentRental', name: 'Cobrado, mas não está no sistema', description: 'veio na planilha da locadora, mas não está nessa filial no sistema.' }
]

export default rentalReportOptions
