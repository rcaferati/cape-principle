
// Output permitted inside decide.
function publish()       { console.log("PUBLISH") }
export function decide(current)          {
  publish()
  return current
}
console.log(decide(false))
