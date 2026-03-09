const escapeCsvValue = (value) => {
  if (value === null || value === undefined) {
    return ''
  }

  const text = String(value)
  if (/["\n\r;,]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

export const downloadCsv = ({ fileName, columns, rows }) => {
  const headerLine = columns.map((column) => escapeCsvValue(column.label)).join(';')
  const lines = rows.map((row) => columns.map((column) => escapeCsvValue(row[column.key])).join(';'))
  const csvContent = [headerLine, ...lines].join('\n')

  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}