// This process receives no controller implementation or evaluation data.
import {readFileSync} from 'node:fs'
import {forecast,readable} from './predict.mjs'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=forecast(read('sites.json'),read('calibration.json'))
process.stdout.write(process.argv[2]==='--report'?readable(data):JSON.stringify(data)+'\n')
