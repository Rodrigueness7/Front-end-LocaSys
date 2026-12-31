import { Document, Page, PDFViewer, StyleSheet, Text, View } from "@react-pdf/renderer"

const styles = StyleSheet.create({
    page: { padding: 28, paddingBottom: 44, fontSize: 9, color: '#0f172a' },
    top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14, color: '#475569' },
    title: { fontSize: 16, fontFamily: 'Helvetica-Bold', marginBottom: 3 },
    subtitle: { fontSize: 10, color: '#475569', marginBottom: 12 },
    section: { marginBottom: 16 },
    sectionTitle: { fontSize: 11, fontFamily: 'Helvetica-Bold', marginBottom: 5 },
    row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
    head: { backgroundColor: '#eaecfa', fontFamily: 'Helvetica-Bold' },
    total: { backgroundColor: '#f5f6fc', fontFamily: 'Helvetica-Bold' },
    cell: { paddingVertical: 5, paddingHorizontal: 5 },
    footer: { position: 'absolute', bottom: 20, left: 28, right: 28, textAlign: 'center', color: '#64748b' }
})

function Row({ columns, values, style, ...props }) {
    return (
        <View style={[styles.row, style]} wrap={false} {...props}>
            {columns.map(({ width, isNumber }, index) => (
                <Text key={index} style={[styles.cell, { width, textAlign: isNumber ? 'right' : 'left' }]}>{values[index]}</Text>
            ))}
        </View>
    )
}

// Relatório em formato de tabela. O cabeçalho da tabela se repete em cada página
export default function TablePdf({ title, subtitle, sections, user }) {
    return (
        <PDFViewer style={{ width: '100%', height: '100vh' }}>
            <Document title={title}>
                <Page size="A4" style={styles.page}>
                    <View style={styles.top}>
                        <Text>Locasys</Text>
                        <Text>{`Emitido em ${new Date().toLocaleDateString('pt-BR')} por ${user}`}</Text>
                    </View>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                    {sections.map(({ title, columns, rows, total }, index) => (
                        <View key={index} style={styles.section}>
                            {title && (<Text style={styles.sectionTitle} minPresenceAhead={50}>{title}</Text>)}
                            <Row columns={columns} values={columns.map(item => item.name)} style={styles.head} fixed></Row>
                            {rows.map((values, row) => <Row key={row} columns={columns} values={values}></Row>)}
                            {total && (<Row columns={columns} values={total} style={styles.total}></Row>)}
                        </View>
                    ))}
                    <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}></Text>
                </Page>
            </Document>
        </PDFViewer>
    )
}
