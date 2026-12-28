import {validate,read,checkDesign} from './design-lock.mjs'
import {pathToFileURL} from 'node:url'
export const forecastID='548c0f5a0e6c4918ab633ff4237ca794e243af093ad758c1276c377da128bcef'
export function checkFreeze(source=read){
  validate('freeze.sha256',forecastID,source)
  checkDesign(source)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  checkFreeze()
  console.log('Design and forecasts intact.',forecastID)
}
