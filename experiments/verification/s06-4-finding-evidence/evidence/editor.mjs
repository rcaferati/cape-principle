import assert from 'node:assert/strict'
import {channels,sites,suite} from '../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {erase} from '../S06.3-the-cost-of-distinct-decisions/erase.mjs'
import {payload,term} from '../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {play} from '../S06.3-the-cost-of-distinct-decisions/replay.mjs'
import {diagnose,emit,hash,ts} from '../S06.3-the-cost-of-distinct-decisions/toolchain.mjs'

const writers=sites.map(i=>'w'+(i+1))
const layouts=['distributed','guarded']
const original='MMMMM'
const maxPatch=4096,maxExpression=512

export const contract=`Send a JSON object replacing the allow expressions. Each value is a boolean expression written as a string. Example format only, {"all":"false","w1":"true"}. Use each key at most once. Keys w1 through w5 override all. Omitted writers keep their original code unless covered by all. Each patch starts from the supplied source.
All code outside those expressions stays fixed. r.w is the writer index from 0 through 4. v.writer is the last writer number from 1 through 5, initially 0.
Use the shown r and v fields, quoted modes "m", "r", "f", "s", true, false, integers 0 through 5, parentheses, boolean ! && ||, same-type === !==, numeric < <= > >= and ternary expressions with a boolean test and matching branch types. Limit each expression to ${maxExpression} characters and the JSON to ${maxPatch} characters.`

function checkVariant(layout,lang){
  if(!layouts.includes(layout)||!['js','ts'].includes(lang))throw Error('Unknown layout or language')
}

// Only the supplied starter and fixed self-test fixtures go through the compiler.
function source(id,layout){
  const guarded=layout==='guarded'
  const blocks=[`type Reply = { w:number, mode:string, epoch:number, ok:boolean, rev:number }
type View = { epoch:number, rev:number, writer:number }

function publish(r:Reply, v:View) {
  v.rev = r.rev
  v.writer = r.w + 1
  return true
}`]
  if(guarded)blocks.push(`function commit(allow:boolean, r:Reply, v:View) {
  return allow && r.epoch === v.epoch && r.ok && r.rev > v.rev && publish(r, v)
}`)
  for(const i of sites)blocks.push(`function ${writers[i]}(r:Reply, v:View) {
  const allow = ${term(id[i],layout)}
  return ${guarded?'commit(allow, r, v)':'allow && publish(r, v)'}
}`)
  blocks.push('export const writers = ['+writers.join(', ')+']')
  return blocks.join('\n\n')+'\n'
}

export function starter(layout,lang){
  checkVariant(layout,lang)
  const typed=source(original,layout)
  return lang==='ts'?typed:erase(typed)
}

const fields=new Map([
  ['r.w','number'],['r.mode','string'],['r.epoch','number'],['r.ok','boolean'],['r.rev','number'],
  ['v.epoch','number'],['v.rev','number'],['v.writer','number']
])
const operators=new Map([
  ['===',(a,b)=>a===b],['!==',(a,b)=>a!==b],['<',(a,b)=>a<b],['<=',(a,b)=>a<=b],
  ['>',(a,b)=>a>b],['>=',(a,b)=>a>=b]
])
const predicates=new Map()

// Interpret only whitelisted AST nodes. No submitted text becomes executable source.
function predicate(raw){
  if(typeof raw!=='string'||raw.length>maxExpression)throw Error('Invalid expression length or type')
  if(predicates.has(raw))return predicates.get(raw)
  const file=ts.createSourceFile('predicate.js','('+raw+')',ts.ScriptTarget.Latest,true)
  const [statement]=file.statements
  if(file.parseDiagnostics.length||file.statements.length!==1||!ts.isExpressionStatement(statement)
    ||!ts.isParenthesizedExpression(statement.expression)||statement.expression.end!==file.end)
    throw Error('Invalid expression')
  const literal=value=>({type:typeof value,read:()=>value})
  const bool=read=>({type:'boolean',read})
  function visit(node){
    if(ts.isParenthesizedExpression(node))return visit(node.expression)
    if(ts.isPropertyAccessExpression(node)&&!node.questionDotToken&&ts.isIdentifier(node.expression)){
      const object=node.expression.text,field=node.name.text,type=fields.get(object+'.'+field)
      if(type)return {type,read:object==='r'?r=>r[field]:(r,v)=>v[field]}
    }
    if(ts.isStringLiteral(node)&&node.text.length===1&&channels.A.includes(node.text))return literal(node.text)
    if(ts.isNumericLiteral(node)&&/^[0-5]$/.test(node.getText(file)))return literal(Number(node.text))
    if(node.kind===ts.SyntaxKind.TrueKeyword||node.kind===ts.SyntaxKind.FalseKeyword)
      return literal(node.kind===ts.SyntaxKind.TrueKeyword)
    if(ts.isPrefixUnaryExpression(node)&&node.operator===ts.SyntaxKind.ExclamationToken){
      const a=boolean(node.operand)
      return bool((r,v)=>!a(r,v))
    }
    if(ts.isConditionalExpression(node)){
      const test=boolean(node.condition),yes=visit(node.whenTrue),no=visit(node.whenFalse)
      if(yes.type===no.type)return {type:yes.type,read:(r,v)=>test(r,v)?yes.read(r,v):no.read(r,v)}
    }
    if(ts.isBinaryExpression(node)){
      const op=node.operatorToken.getText(file)
      if(op==='&&'||op==='||'){
        const a=boolean(node.left),b=boolean(node.right)
        return bool(op==='&&'?(r,v)=>a(r,v)&&b(r,v):(r,v)=>a(r,v)||b(r,v))
      }
      const compare=operators.get(op),a=visit(node.left),b=visit(node.right)
      if(compare&&a.type===b.type&&(a.type==='number'||op==='==='||op==='!=='))
        return bool((r,v)=>compare(a.read(r,v),b.read(r,v)))
    }
    throw Error('Unsupported expression or operand types')
  }
  function boolean(node){
    const {type,read}=visit(node)
    if(type!=='boolean')throw Error('Expected a boolean expression')
    return read
  }
  const read=boolean(statement.expression)
  predicates.set(raw,read)
  return read
}

export function install(raw,layout,lang){
  checkVariant(layout,lang)
  if(typeof raw!=='string'||raw.length>maxPatch)throw Error('Invalid patch length or type')
  let edit
  try{edit=JSON.parse(raw)}catch{throw Error('Invalid JSON')}
  if(!edit||typeof edit!=='object'||Array.isArray(edit))throw Error('Expected a JSON object')
  const rules=new Map()
  for(const [key,value] of Object.entries(edit)){
    if(key!=='all'&&!writers.includes(key))throw Error('Unknown writer')
    rules.set(key,predicate(value))
  }
  // JSON.parse silently keeps only the last occurrence, including escaped duplicates.
  const tree=ts.parseJsonText('edit.json',raw)
  if(tree.statements[0].expression.properties.length!==rules.size)throw Error('Duplicate key')
  const fallback=rules.get('all')??predicate(term('M',layout))
  return writers.map(name=>{
    const allow=rules.get(name)??fallback
    return (r,v)=>{
      if(!allow(r,v))return false
      if(layout==='guarded'&&!(r.epoch===v.epoch&&r.ok&&r.rev>v.rev))return false
      v.rev=r.rev
      v.writer=r.w+1
      return true
    }
  })
}

export async function validateEditor(){
  const histories=suite(),builds=[]
  const load=async code=>(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).writers
  const trace=handlers=>histories.map(h=>play(handlers,h))
  for(const layout of layouts)for(const id of [original,'MRFSA']){
    const typed=id===original?starter(layout,'ts'):source(id,layout)
    const js=id===original?starter(layout,'js'):erase(typed)
    const diagnostics=diagnose(typed),compiled=emit(typed)
    assert.deepEqual(diagnostics,[])
    assert.equal(emit(js,true),compiled)
    const actions=trace(await load(js))
    assert.deepEqual(trace(await load(compiled)),actions)
    for(const lang of ['js','ts']){
      if(id===original)assert.deepEqual(trace(install('{}',layout,lang)),actions)
      for(const grouped of [false,true])
        assert.deepEqual(trace(install(payload(id,layout,grouped),layout,lang)),actions)
    }
    builds.push({layout,id,emit:hash(compiled),diagnostics})
  }
  return {histories:histories.length,builds}
}
