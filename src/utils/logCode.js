// O log guarda o código do equipamento no fim da descrição: "Transferido Código 90001".
// O acento pode ter sido gravado errado, então ele não é conferido
const logCode = (description) => description?.match(/C\S+digo (\d+)$/)?.[1] ?? ''

export default logCode
