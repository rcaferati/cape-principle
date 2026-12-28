module replay
import std/os/file
import std/os/path

struct trial(family : int, architecture : int, policy : int, size : int, variant : int,
             fresh : bool, enabled : int, world : int)
struct publication(token : string, write : int)

// A negative result leaves the register alone. Zero is a real owner or revision.
fun publish(i : int, route : string, value : int) : total publication
  val action = if value < 0 then "R0" else "W" ++ value.show
  Publication(i.show ++ route ++ action,value)

fun bit(t : trial, index : int) : total bool
  (t.world / (2 ^ index)) % 2 == 1

fun disabled(t : trial, listener : int) : total bool
  t.enabled != 3 && t.enabled != listener

fun display(t : trial, rev : int) : total int
  val changed = if t.family == 2 then t.variant == 2 else t.variant == 1
  if rev == 0 then 0 elif rev == 2 && changed then 8 else 7

// In a collision, desired is the active claimant and fallback is the snapshot
// on close. Elsewhere fallback is the unconditional publication.
fun decide(t : trial, rule : int, desired : int, current : int, fallback : int) : total int
  if rule == 3 then -1
  elif rule == 2 then fallback
  elif rule == 4 then
    if display(t,current) != display(t,desired) then desired else -1
  elif t.family == 0 then
    if t.fresh then desired else -1
  elif t.family == 1 then desired
  elif t.family == 4 then -1
  elif desired > current then desired
  else -1

fun first-site(t : trial, i : int) : total bool
  if t.family == 0 then i == 0 else i == 1

// A callback's own rule depends on its own correctness bit. With a single
// local fault the other installed callbacks keep their original rule.
fun installed(t : trial, i : int) : total int
  if t.family == 4 then
    if t.policy == 0 || bit(t,t.size + i - 1) then 0 else 2
  elif t.policy == 1 || t.policy == 5 then
    if first-site(t,i) then 2 else 0
  else t.policy

// All callers of a shared rule see the same correctness bit. Policy 5
// explicitly restricts the defect to a request from the first site.
fun shared-rule(t : trial, i : int) : total int
  if t.family == 4 then
    if t.policy == 0 || t.policy == 3 then 0
    elif t.policy == 2 then 2
    elif bit(t,t.size) then 0 else 2
  elif t.policy == 1 then 2
  elif t.policy == 5 then
    if first-site(t,i) then 2 else 0
  else t.policy

fun guarded-commit(t : trial, i : int, desired : int, current : int, fallback : int) : total publication
  val result = decide(t,shared-rule(t,i),desired,current,fallback)
  publish(i,"G",result)

// This value contains no publication or continuation. The executor alone
// sees the shared policy and target state on this path.
struct proposal(site : int, requested : int, alternate : int)

fun execute(t : trial, request : proposal, current : int) : total publication
  val rule = shared-rule(t,request.site)
  val result = decide(t,rule,request.requested,current,request.alternate)
  publish(request.site,"P",result)

fun offer(t : trial, i : int, desired : int, current : int, fallback : int) : total publication
  if t.architecture == 0 then
    val result = decide(t,installed(t,i),desired,current,fallback)
    publish(i,"L",result)
  elif t.architecture == 1 then guarded-commit(t,i,desired,current,fallback)
  else
    val request = Proposal(i,desired,fallback)
    execute(t,request,current)

// Cascade. Remove cut edges before the child enters the FIFO.
fun children(t : trial, i : int, count : int) : total list<int>
  val start = t.variant * i
  if start + 1 >= count then Nil else
    list(start + 1,start + t.variant).filter fn(j)
      if j == 1 then !disabled(t,1)
      elif j == t.variant + 1 then !disabled(t,2)
      else True

fun cascade(t : trial, count : int, queue : list<int>, ticks : list<int>) : total list<string>
  match ticks
    Nil -> if queue.is-empty then Nil else ["pending"]
    Cons(_,more) ->
      match queue
        Nil -> Cons(".",cascade(t,count,Nil,more))
        Cons(i,tail) ->
          val result = offer(t,i,1,0,1)
          val next = if result.write < 0 then tail else tail ++ children(t,i,count)
          Cons(result.token,cascade(t,count,next,more))

// Collision. A live panel has a nonnegative snapshot even if the register
// was at base when it opened. At most one other panel can survive a close.
struct panels(lhs : int, rhs : int, saved-a : int, saved-b : int)

fun collision(t : trial, state : panels, slots : list<char>) : total list<string>
  match slots
    Nil -> Nil
    Cons(op,rest) ->
      val is-a = op == 'A' || op == 'a'
      val i = if is-a then 1 else 2
      if disabled(t,i) then Cons(i.show ++ "-D0",collision(t,state,rest)) else
        val opening = op == 'A' || op == 'B'
        val left = is-a || t.variant == 0
        val current = if left then state.lhs else state.rhs
        val own = if is-a then state.saved-a else state.saved-b
        val other = if is-a then state.saved-b else state.saved-a
        val survivor = if t.variant == 0 && other >= 0 then 3 - i else 0
        val desired = if opening then i else survivor
        val fallback = if opening then i else own
        val result = offer(t,i,desired,current,fallback)
        val after = if result.write < 0 then current else result.write
        val lhs = if left then after else state.lhs
        val rhs = if left then state.rhs else after
        val held = if opening then current else -1
        val next = if is-a then Panels(lhs,rhs,held,other) else Panels(lhs,rhs,other,held)
        Cons(result.token,collision(t,next,rest))

// Feedback. Only a successful publication can send an event to the peer.
fun feedback(t : trial, i : int, rev : int, screen : int, store : int, ticks : list<int>) : total list<string>
  match ticks
    Nil -> Nil
    Cons(_,rest) ->
      if i == 0 then Cons(".",feedback(t,0,rev,screen,store,rest))
      elif disabled(t,i) then Cons(i.show ++ "-D0",feedback(t,0,rev,screen,store,rest))
      else
        val current = if i == 1 then screen else store
        val result = offer(t,i,rev,current,rev)
        val next = if result.write < 0 then 0 else 3 - i
        val view = if next == 2 then result.write else screen
        val saved = if next == 1 then result.write else store
        Cons(result.token,feedback(t,next,rev,view,saved,rest))

// Two sweeps. Receipts encode (store, revision) as 3 * store + revision.
// Listener positions advance even if disabled, receipts survive the boundary.
fun stores(t : trial, slots : list<char>, a : int, b : int, receipts : list<int>) : total list<string>
  match slots
    Nil -> Nil
    Cons(letter,rest) ->
      val is-a = letter == 'A'
      val listener = if is-a then 1 else 2
      val pos = if is-a then a else b
      val i = 1 + (pos % t.size)
      val rev = if pos < t.size then 1 else 2
      val next-a = if is-a then a + 1 else a
      val next-b = if is-a then b else b + 1
      if disabled(t,listener) then Cons(i.show ++ "-D0",stores(t,rest,next-a,next-b,receipts)) else
        val key = 3 * i
        val current = if receipts.contains(key + 2) then 2 elif receipts.contains(key + 1) then 1 else 0
        val result = offer(t,i,rev,current,rev)
        val next = if result.write < 0 then receipts else Cons(key + result.write,receipts)
        Cons(result.token,stores(t,rest,next-a,next-b,next))

fun bypass(t : trial, i : int) : total bool
  if t.policy == 3 then bit(t,t.size + i - 1)
  elif t.policy == 4 then bit(t,t.size + i)
  else False

fun cache(t : trial, gap : int) : total list<string>
  list(1,6).map fn(tick)
    if tick > t.size + 1 then "."
    elif tick == gap + 1 then "0-N1"
    else
      val owner-wrote = tick > gap + 1
      val i = if owner-wrote then tick - 1 else tick
      if !bit(t,i - 1) then i.show ++ "-D0"
      elif owner-wrote then i.show ++ "-F0"
      elif bypass(t,i) then publish(i,"X",0).token
      else offer(t,i,0,0,0).token

fun history(line : string) : total string
  match line.split(" ")
    [sf,sa,sp,sn,sv,w,sm,sx] ->
      match [sf,sa,sp,sn,sv,sm,sx].map(fn(s) parse-int(s))
        [Just(f),Just(a),Just(p),Just(n),Just(v),Just(m),Just(x)] ->
          val t = Trial(f,a,p,n,v,w == "1",m,x)
          if f == 0 then
            val count = list(0,n).map(fn(d) v ^ d).sum
            cascade(t,count,[0],list(1,count)).join(" ")
          elif f == 1 then collision(t,Panels(0,0,-1,-1),w.list).join(" ")
          elif f == 2 then
            val rev = if v == 0 then 1 else 2
            val first = if v == 0 then 1 else 2
            feedback(t,first,rev,rev,1,list(1,8)).join(" ")
          elif f == 3 then stores(t,(w ++ w).list,0,0,Nil).join(" ")
          else
            match parse-int(w)
              Just(gap) -> cache(t,gap).join(" ")
              Nothing -> "invalid-gap"
        _ -> "invalid-case"
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
