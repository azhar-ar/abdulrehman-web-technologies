// My personal numbers from the exam, derived from my roll number FA24-BCS-058.
// Every limit in the app reads them from here, so changing N changes everything at once.
const N = 58;                // last two digits of FA24-BCS-058
const P = (N % 5) + 8;       // 58 % 5 = 3, so P = 11 products are seeded
const Q = (N % 5) + 3;       // Q = 6: the most of one product a cart may hold
const T = N * 100;           // T = Rs. 5,800: from this subtotal, shipping is free
const SHIPPING_FEE = 200;    // Rs. 200 shipping below T

module.exports = { N, P, Q, T, SHIPPING_FEE };
