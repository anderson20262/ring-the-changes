// Change ringing in one idea: neighbours may swap places, and no order is ever repeated.
// Ringers write each step as "place notation": x swaps every pair, digits name the places that stay put.
const Method = {
  steps: s => s.match(/x|\d+/g),

  next(row, step) {
    const out = row.slice();
    for (let i = 0; i < row.length; i++) {
      if (step !== 'x' && step.includes(i + 1)) continue;
      if (i + 1 < row.length) { [out[i], out[i + 1]] = [row[i + 1], row[i]]; i++; }
    }
    return out;
  },

  // leads: one place-notation string per lead. Returns leads[] of rows[], starting after rounds.
  ring(n, leads) {
    let row = Array.from({ length: n }, (_, i) => i + 1);
    return leads.map(l => Method.steps(l).map(s => (row = Method.next(row, s))));
  },

  rounds: n => Array.from({ length: n }, (_, i) => i + 1),
};
if (typeof module !== 'undefined') module.exports = Method;
