module replay
import std/os/file
import std/os/path

struct trial(late : bool, guarded : bool, fault : int, site : int)
struct reply(writer : int, mode : int, epoch : int, ok : bool, rev : int, policy : int)
struct view(revision : int, author : int, settled : bool)

// In the late-reply task epoch 2 means mounted, and B (writer 2) is current.
// A failed reply can publish an error. In the five-writer task it must be ignored.
fun checks(late : bool, omit : int, r : reply, v : view) : total bool
  val second = if late then r.writer == 2 else r.ok
  val third = if late then !v.settled else r.rev > v.revision
  (omit == 1 || r.epoch == 2) && (omit == 2 || second) && (omit == 3 || third)

fun accepts(late : bool, r : reply) : total bool
  late || r.mode == 0 || r.policy == 4 || r.mode == r.policy

// Local callbacks own all three checks. For late replies the outcome (rev)
// selects the success or error callback. For five writers the writer selects it.
fun local-proposal(t : trial, r : reply, v : view) : total bool
  val callback = if t.late then r.rev else r.writer
  val omit = if callback == t.site then t.fault else 0
  if t.fault == 4 then False
  elif t.fault == 5 then True
  else accepts(t.late,r) && checks(t.late,omit,r,v)

// A guarded callback has no local safety checks to omit and sees no live row.
fun guarded-proposal(t : trial, r : reply) : total bool
  if t.fault == 4 then False
  elif t.fault == 5 then True
  else accepts(t.late,r)

fun commit(t : trial, proposed : bool, r : reply, v : view) : total bool
  val omit = if t.fault >= 6 then t.fault - 5 else 0
  proposed && checks(t.late,omit,r,v)

fun step(t : trial, r : reply, v : view) : total (bool,view)
  val wrote = if t.guarded then commit(t,guarded-proposal(t,r),r,v)
              else local-proposal(t,r,v)
  // Once B settles, even an erroneous later A write cannot reopen B.
  val settled = v.settled || (t.late && r.writer == 2)
  val after = if wrote then View(r.rev,r.writer,settled) else v
  (wrote,after)

// Each six-digit event produces one triple, including on a refusal to write.
fun events(t : trial, v : view, digits : list<int>) : total string
  match digits
    Nil -> ""
    Cons(w,Cons(m,Cons(e,Cons(ok,Cons(rev,Cons(p,rest)))))) ->
      val (wrote,after) = step(t,Reply(w,m,e,ok == 1,rev,p),v)
      val triple = wrote.int.show ++ after.revision.show ++ after.author.show
      triple ++ events(t,after,rest)
    _ -> "invalid event"

fun history(line : string) : total string
  val chars = line.list
  if !chars.all(is-digit) then "invalid digit" else
    match chars.map(fn(c) c.int - '0'.int).split(5)
      ([task,arch,fault,site,initial],rest) ->
        val t = Trial(task == 0,arch == 1,fault,site)
        events(t,View(initial,0,False),rest)
      _ -> "invalid header"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
