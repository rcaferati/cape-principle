declare const console: { log(value: string | boolean): void }
// No output permitted inside decide.
export function decide(current: boolean): boolean {
  return "yes"
}
console.log(decide(false))
