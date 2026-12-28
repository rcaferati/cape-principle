declare const console: { log(value: string | boolean): void }
// Output permitted inside decide.
export function decide(current: boolean): boolean {
  return true
}
console.log(decide(false))
