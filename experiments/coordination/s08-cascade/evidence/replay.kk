module replay
import std/os/file
import std/os/path

struct trial(width : int, limit : int, policy : int, cut : int, second : int)
struct event(target : int, parent : int, level : int, revision : int)

// Each slot is visited at most once. Its initial revision is B0 (0), and
// the user's selection stays B even if a listener stores revision A1 (1).
fun store(t : trial, e : event) : total int
  val root = e.target == 0
  val first = !root && e.target == t.width * e.parent + 1
  val checked = (t.policy == 1 && root) ||
                (t.policy == 2 && e.level == 2) ||
                (t.policy == 3 && first)
  if (t.policy == 4 && root) || (checked && e.revision != 2) then 0
  else e.revision

fun notify(t : trial, e : event, stored : int) : total list<event>
  if stored == 0 || e.level >= t.limit || t.cut == -1 then Nil else
    val start = t.width * e.target
    val active = list(start + 1, start + t.width).filter(fn(i) i != t.cut && i != t.second)
    active.map(fn(i) Event(i, e.target, e.level + 1, stored))

// The inherited FIFO order fixes both ticks and sibling order. Idle ticks
// after the queue drains are implicit. A nonempty queue at T is invalid.
fun drain(t : trial, queue : list<event>, ticks : list<int>) : total list<string>
  match queue
    Nil -> Nil
    Cons(e,rest) ->
      match ticks
        Nil -> ["pending-at-horizon"]
        Cons(_,remaining) ->
          val after = store(t,e)
          val row = [e.target.show, e.parent.show, e.level.show, after.show].join(",")
          Cons(row,drain(t,rest ++ notify(t,e,after),remaining))

fun history(line : string) : total string
  match line.split(" ").map(fn(s) parse-int(s))
    [Just(b),Just(d),Just(reply),Just(policy),Just(cut),Just(second)] ->
      val t = Trial(b,d,policy,cut,second)
      val horizon = list(0,d).map(fn(j) b ^ j).sum
      drain(t,[Event(0,-1,0,reply)],list(1,horizon)).join(" ")
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
