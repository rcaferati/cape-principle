module replay
import std/os/file
import std/os/path

// Zero marks the owner publication. Negative positions pad the schedule.
fun schedule(n : int, gap : int) : total list<int>
  list(1,6).map fn(tick)
    if tick > n + 1 then -1
    elif tick == gap + 1 then 0
    elif tick <= gap then tick
    else tick - 1

// A base-four digit encodes one module's route and guard. All queued
// replies carry revision zero. A private key still wants that revision.
fun admit(kind : string, bits : int, i : int, minimum : int) : total string
  val digit = (bits / (4 ^ (i - 1))) % 4
  val own-key = i > 1 && kind == "P"
  val desired = if own-key then 0 else 1
  val threshold = if own-key then 0 else minimum
  if i > 1 && kind == "U" then "U"
  elif digit % 2 == 0 then "D"
  elif digit >= 2 && 0 < desired then "G"
  elif 0 < threshold then "F"
  elif own-key then "P"
  else "W"

fun replay(kind : string, bits : int, slots : list<int>, minimum : int, stored : string) : total list<string>
  match slots
    Nil -> Nil
    Cons(i,rest) ->
      val action = if i == 0 then "N" elif i < 0 then "I" else admit(kind,bits,i,minimum)
      val after = if i == 0 then "1" elif action == "W" then "0" else stored
      val next-min = if i == 0 then 1 else minimum
      val target = if i > 0 then i else 0
      val token = action ++ target.show ++ "/" ++ after
      Cons(token,replay(kind,bits,rest,next-min,after))

fun history(line : string) : total string
  match line.split(" ")
    [sn,kind,sx,sg,sv] ->
      match [sn,sx,sg,sv].map(fn(s) parse-int(s))
        [Just(n),Just(x),Just(g),Just(v)] ->
          val initial-min = if v == 0 then 1 else 0
          replay(kind,x,schedule(n,g),initial-min,"-").join(" ")
        _ -> "invalid-case"
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
