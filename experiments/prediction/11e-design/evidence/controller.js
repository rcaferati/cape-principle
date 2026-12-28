// A gallery editor wants one tick in hand for last-minute corrections.
// A staff pick gets the first look and the editor trusts it enough to
// waive that cushion. Otherwise the editor reads in display order.
function choose(view) {
  const finishes = view.offers.map(offer => {
    // Budget for a fairly bad run. With a proof sheet, set aside the
    // single worst example and use the slower end of the remaining three.
    // Without one, take the historical figure at face value.
    const estimate = offer.preview === null
      ? offer.hint
      : offer.preview.slice().sort((a, b) => a - b)[2];
    // The restoration service limits how much repair time to reserve.
    const repair = view.restore === null ? estimate : Math.min(estimate, view.restore);
    return offer.base + repair;
  });

  const pick = view.offers.findIndex(offer => offer.recommended);
  if (pick >= 0 && finishes[pick] <= view.budget) return pick;

  const comfortable = finishes.findIndex(time => time < view.budget);
  if (comfortable >= 0) return comfortable;

  // When squeezed, take the shortest estimate, breaking ties by position.
  return finishes.indexOf(Math.min(...finishes));
}
