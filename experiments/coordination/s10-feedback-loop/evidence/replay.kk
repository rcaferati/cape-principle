module replay
import std/os/file
import std/os/path

// Every event in a trial carries the same revision and value. Only its
// destination changes when the next callback enqueues a notification.
struct trial(rev : int, changed : bool, interval : int, copies : int, policy : int, enabled : int)
struct machine(screen : int, store : int, credits : int, cooldown : int, queue : list<string>)

fun displayed(t : trial, revision : int) : total int
  if revision == 2 && t.changed then 8 else 7

fun accepts(t : trial, listener : int, current : int) : total bool
  if t.enabled != 3 && t.enabled != listener then False
  elif t.policy == 1 then displayed(t,current) != displayed(t,t.rev)
  elif t.policy == 2 then t.rev > current
  else True

fun step(t : trial, m : machine) : total (string,int,machine)
  match m.queue
    Nil -> ("-",0,m)
    Cons(head,rest) ->
      if m.cooldown > 0 then
        ("-",0,Machine(m.screen,m.store,m.credits,m.cooldown - 1,m.queue))
      else
        val to-screen = head == "S"
        val listener = if to-screen then 1 else 2
        val current = if to-screen then m.screen else m.store
        val accepted = accepts(t,listener,current)
        val write = if accepted then listener else 0
        val screen = if write == 1 then t.rev else m.screen
        val store = if write == 2 then t.rev else m.store
        // The fuse spends one credit per emission, regardless of its fan-out.
        val emit = accepted && !(t.policy == 3 && to-screen) && m.credits != 0
        val credits = if emit && t.policy == 4 then m.credits - 1 else m.credits
        val next = if to-screen then "V" else "S"
        val pending = if emit then rest ++ list(1,t.copies,fn(_) next) else rest
        val delay = if pending.is-empty then 0 else t.interval - 1
        (head,write,Machine(screen,store,credits,delay,pending))

fun snapshots(t : trial, m : machine, ticks : list<int>) : total list<string>
  match ticks
    Nil -> Nil
    Cons(_,remaining) ->
      val (delivered,write,s) = step(t,m)
      val queue = if s.queue.is-empty then "-" else s.queue.join("")
      val fields = [delivered,write.show,s.screen.show,s.store.show,s.credits.show,s.cooldown.show,queue]
      Cons(fields.join(","),snapshots(t,s,remaining))

fun history(line : string) : total string
  match line.split(" ").map(fn(s) parse-int(s))
    [Just(scene),Just(c),Just(f),Just(policy),Just(enabled)] ->
      val rev = if scene == 0 then 1 else 2
      val start = if scene == 0 then "S" else "V"
      val credits = if policy == 4 then 10 else -1
      val t = Trial(rev,scene == 2,c,f,policy,enabled)
      snapshots(t,Machine(rev,1,credits,0,[start]),list(1,64)).join(" ")
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
