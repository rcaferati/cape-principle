module replay
import std/os/file
import std/os/path

struct trial(shared : bool, profile : int, policy : int, enabled : int)
struct registers(lhs : int, rhs : int, saved-a : int, saved-b : int)

fun schedule(n : int) : total string
  match n
    0 -> "AaBb"
    1 -> "BbAa"
    2 -> "ABba"
    3 -> "BAab"
    4 -> "ABab"
    5 -> "BAba"
    _ -> ""

// The token is the installed owner. Only the value guard compares projections.
fun displayed(t : trial, owner : int) : total int
  if owner == 0 then 0
  elif owner == 1 then
    if t.profile == 2 || t.profile == 4 then 0 else 1
  elif t.profile == 1 then 1
  elif t.profile == 3 || t.profile == 4 then 0
  else 2

// A nonnegative capture denotes a live panel, even when it captured the base.
// Only the peer can survive this close in the two-panel fixture.
fun restore(t : trial, panel : int, current : int, saved : int, peer-saved : int) : total int
  val survivor = if t.shared && peer-saved >= 0 then 3 - panel else 0
  match t.policy
    0 -> saved
    1 -> if current == panel then saved else -1
    2 -> if displayed(t,current) == displayed(t,panel) then saved else -1
    3 -> 0
    4 -> if current != survivor then survivor else -1
    5 -> if current == panel then saved else -1
    _ -> -1

fun step(t : trial, r : registers, op : char) : total (int,registers)
  val is-a = op == 'A' || op == 'a'
  val opening = op == 'A' || op == 'B'
  val panel = if is-a then 1 else 2
  if t.enabled != 3 && t.enabled != panel then (-1,r) else
    val on-left = t.shared || is-a
    val current = if on-left then r.lhs else r.rhs
    val saved = if is-a then r.saved-a else r.saved-b
    val peer-saved = if is-a then r.saved-b else r.saved-a
    val write = if opening then (if t.policy == 6 then -1 else panel)
                else restore(t,panel,current,saved,peer-saved)
    val next = if write < 0 then current else write
    val own = if opening then current else -1
    // Splice out the retiring predecessor without changing a newer owner.
    val splice = !opening && t.shared && t.policy == 5 && peer-saved == panel
    val peer = if splice then saved else peer-saved
    val lhs = if on-left then next else r.lhs
    val rhs = if on-left then r.rhs else next
    val after = if is-a then Registers(lhs,rhs,own,peer) else Registers(lhs,rhs,peer,own)
    (write,after)

fun snapshots(t : trial, r : registers, slots : list<char>) : total list<string>
  match slots
    Nil -> Nil
    Cons(op,rest) ->
      val (write,s) = step(t,r,op)
      val fields = [write,s.lhs,s.rhs,s.saved-a,s.saved-b]
      Cons(fields.map(fn(n) n.show).join(","),snapshots(t,s,rest))

fun history(line : string) : total string
  match line.split(" ").map(fn(s) parse-int(s))
    [Just(order),Just(layout),Just(profile),Just(policy),Just(enabled)] ->
      val t = Trial(layout == 0,profile,policy,enabled)
      snapshots(t,Registers(0,0,-1,-1),schedule(order).list).join(" ")
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
