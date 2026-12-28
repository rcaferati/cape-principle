import {validate,read,checkDesign} from './design-lock.mjs'
import {pathToFileURL} from 'node:url'
export const forecastID='7fd5e85e6cf4d3f3282bd606f5791dfd815c19f5d02ce4aaf82803fb49b45399'
export function checkFreeze(source=read){
  validate('freeze.sha256',forecastID,source)
  checkDesign(source)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  checkFreeze()
  console.log('Design and forecasts intact.',forecastID)
}
