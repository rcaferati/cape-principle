module replay
import std/os/file
import std/os/path

struct trial(width : int, overlap : int, cut : int, policy : int, enabled : int)

// With one revision, a store ID is a complete receipt. Keep successful
// publications newest first so each policy can consult its own scope.
fun refuses(policy : int, store : int, receipts : list<int>) : total bool
  match receipts
    Nil -> False
    Cons(latest,_) ->
      if policy == 0 then False
      elif policy == 1 then store != 1 && receipts.contains(store)
      elif policy == 2 then latest == store
      elif policy == 3 then receipts.contains(store)
      else True

fun replay(t : trial, slots : list<char>, a : int, b : int, receipts : list<int>) : total list<string>
  match slots
    Nil -> Nil
    Cons(letter,rest) ->
      val from-a = letter == 'A'
      val listener = if from-a then 1 else 2
      val store = if from-a then a elif b <= t.overlap then b else t.width + b
      val suppressed = !from-a && ((t.cut == 1 && b == 1) || (t.cut == 2 && b == t.width))
      val outcome =
        if t.enabled != 3 && t.enabled != listener then "D"
        elif suppressed then "C"
        elif refuses(t.policy,store,receipts) then "R"
        else "W"
      val updated = if outcome == "W" then Cons(store,receipts) else receipts
      // Scheduled route positions advance even for disabled and cut slots.
      val next-a = if from-a then a + 1 else a
      val next-b = if from-a then b else b + 1
      Cons(outcome ++ store.show,replay(t,rest,next-a,next-b,updated))

fun history(line : string) : total string
  match line.split(" ")
    [sn,sk,order,sc,sp,sm] ->
      match [sn,sk,sc,sp,sm].map(fn(s) parse-int(s))
        [Just(n),Just(k),Just(c),Just(p),Just(m)] ->
          replay(Trial(n,k,c,p,m),order.list,1,1,Nil).join(" ")
        _ -> "invalid-case"
    _ -> "invalid-case"

pub fun main() : <fsys,exn,console> ()
  val input = read-text-file("cases.txt".path)
  input.lines.foreach fn(line)
    if line != "" then println(history(line))
