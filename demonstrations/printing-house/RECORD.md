# Observation format

In results.json store {seal,scope,sweep,exhaustive,price,controls,observed}. Every list uses increasing order by loop nest as stated here. Objects compare by keys. The stored receipt and lock use the convention of The Last Cut.

- scope rows [n,pressLetter,editionCount,exceptionSuccessBool] n=1…12, then A…D.
- sweep rows [n,k,R,P,X] in n,k order. Each of R,P,X is {wire,values,bytes,copied,writes,retained,restated,final}. wire is the JSON array itself. values excludes any reference. copied is m for X else 0. writes is values+copied. retained counts fields automatically kept without editor input (m−values). restated is values−k. final is a flat array starting with year. Both palettes must match and pass to record a row.
- exhaustive rows [q,n,route,forms,accepted,distinct,histogram] for q=2,8 then n=1…3 then R,P,X. histogram of minima indexed 0…m inclusive.
- price rows [k,f,full,extension,c,chosenRoute,chosenCharge,patchCharge] for k,f then full=0,1 then extension=0,1 then c=0,1. Flags are integers. fullWithFreeCopy means copy price 0 with extension on, both break-even observations use k=1 and full validation. atEight has extension off at k=1, full, f=8.
- controls rows [wire,status,final] in PLAN order. final is flat, approved if blocked. Wires in order are R year 1897, six zeros / P 0=1897,4=0 / R 1897 only / P guard 0,0=1897 / P 4=7 / P 0=1897,0=1897 / P 7=1 / X source 0,0=1897 / X empty / P seven-field redesign. Status codes in predictions order. observed matches keys in predictions. seal is the stored lock seal.
