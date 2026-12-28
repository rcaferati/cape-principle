module probeopenhelper

fun publish() : console ()
  println("PUBLISH")

fun decide(current : bool) : console bool
  publish()
  current

pub fun main() : console ()
  println(decide(False))
