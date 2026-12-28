module replay
import std/os/file
import std/os/path

// Leaves use 0 and 1. Every query is packed as 10 * depth + bit.
// Numeric minimization handles the low-bit tie break at equal depth.
fun record(code : int) : total string
  if code == 0 then "0P"
  elif code == 1 then "0F"
  elif code >= 100 then "A" ++ (code % 10).show
  else code.show

fun solve(width : int, labels : vector<char>) : exn string
  val count = 3 ^ width
  val unset = 10 * (width + 1)
  var values := vector(count,unset)
  var best := unset
  var world := 0
  var place := 1
  var binary := 1
  // Every answer replaces a zero trit with a larger digit. In descending
  // address order, both children are ready before we visit their parent.
  for(count) fn(offset)
    val state = count - 1 - offset
    best := unset
    world := 0
    place := 1
    binary := 1
    for(width) fn(i)
      val digit = (state / place) % 3
      if digit == 0 then
        val off = values[state + place]
        val on = values[state + 2 * place]
        // Two equal leaf labels certify the entire current subcube.
        val choice = if off == on && off < 10 then off
                     else 10 * (1 + max(off,on) / 10) + i
        if choice < best then best := choice
      elif digit == 2 then world := world + binary
      place := place * 3
      binary := binary * 2
    // No split was available exactly when all facts were answered.
    val result = if best != unset then best
                 elif labels[world] == 'P' then 0 else 1
    values[state] := result
  values.map(record).list.join

fun replay(line : string) : exn string
  match line.split(" ")
    [sn,_,_,labels] ->
      match parse-int(sn)
        Just(n) -> solve(2 * n,labels.list.vector)
        Nothing -> "invalid-size"
    _ -> "invalid-table"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(replay(line))
