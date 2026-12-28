
// No output permitted inside decide.
export function decide(current)          {
  console.log("PUBLISH")
  return current
}
console.log(decide(false))
