# 09A · Tokens

Each encoding counts title layers and parent rows as separate files. Sum only selected files. The full list is a single file. The ordered string answer has its own measured cost for every nonempty mask from 1 to 1,023 in ascending order. The first row occupies the lowest bit. Every selection of the same size receives equal weight.

The 45 eight-title selections for archived Studies average 5,323.2 title-layer tokens, 38,973.6 parent-row tokens, 51,263 full-list tokens and 139.6 ordered-string tokens with o200k_base. The list costs about 367 times the mean ordered answer. The anonymous fixture has different strings and properties. Both encodings were measured using tiktoken 1.0.22. The tables allow recalculation of means without access to private documents. Retokenizing the originals requires those documents.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library.
