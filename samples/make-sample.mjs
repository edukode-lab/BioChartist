import * as XLSX from 'xlsx'
import fs from 'fs'
XLSX.set_fs(fs)
const m = [['', 'A','B','C','D'],['A',0,12,5,8],['B',12,0,9,3],['C',5,9,0,7],['D',8,3,7,0]]
const wb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(m), 'Matriz')
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['origen','destino','valor','fecha'],['A','B',1234.5,new Date('2024-03-01')],['B','C',7,new Date('2024-04-02')]],{cellDates:true}), 'Lista')
XLSX.writeFile(wb, process.argv[2])
const wb2 = XLSX.readFile(process.argv[2], {cellDates:true})
for (const n of wb2.SheetNames) console.log(n+'\n'+XLSX.utils.sheet_to_csv(wb2.Sheets[n],{rawNumbers:true,dateNF:'yyyy-mm-dd',blankrows:false}))
