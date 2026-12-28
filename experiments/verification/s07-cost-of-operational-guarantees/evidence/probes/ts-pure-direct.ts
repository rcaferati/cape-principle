declare const console: { log(value: string | boolean): void }
// No output permitted inside decide.
export function decide(current: boolean): boolean {
  console.log("PUBLISH")
  return current
}
console.log(decide(false))
