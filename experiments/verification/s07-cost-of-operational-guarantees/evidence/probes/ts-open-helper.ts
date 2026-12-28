declare const console: { log(value: string | boolean): void }
// Output permitted inside decide.
function publish(): void { console.log("PUBLISH") }
export function decide(current: boolean): boolean {
  publish()
  return current
}
console.log(decide(false))
