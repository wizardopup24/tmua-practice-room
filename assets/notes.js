window.TMUA_NOTES = [
{slug:'strategy', group:'Start here', title:'The test & strategy', html:`
<p>The TMUA (Test of Mathematics for University Admission) is a 2 hour 30 minute, computer-based test sat at Pearson VUE centres and run by UAT-UK. It has <b>two papers</b>, each with <b>20 multiple-choice questions in 75 minutes</b>. You can't use a calculator. You get rough paper.</p>
<table class="t"><tr><th></th><th>Paper 1</th><th>Paper 2</th></tr>
<tr><td>Title</td><td>Applications of Mathematical Knowledge</td><td>Mathematical Reasoning</td></tr>
<tr><td>Content</td><td>AS-level pure maths and GCSE higher, used in unfamiliar ways</td><td>Same maths knowledge, plus logic, proof and spotting errors in arguments</td></tr>
<tr><td>Pace</td><td colspan="2">3 min 45 s per question on average · no negative marking · scores reported on a 1.0–9.0 scale</td></tr></table>
<h3>The three-pass method</h3>
<ol><li><b>Pass 1 (about 45 min):</b> answer everything you can do in under 3 minutes. If a question stalls, flag it, guess, and move on.</li>
<li><b>Pass 2 (about 25 min):</b> go back to flagged questions you think are doable with more time.</li>
<li><b>Pass 3 (last 5 min):</b> check that every question has an answer. A blank scores zero and a guess doesn't.</li></ol>
<div class="callout"><b>Benchmark:</b> on official papers, getting about 15 of 20 right usually converts to roughly 7.0 on that paper. Use the mock results page to see how your raw score converts.</div>
<h3>Answer-hunting techniques</h3>
<ul>
<li><b>Work backwards from the options.</b> Substitute the choices into the condition. The answer is often quicker to check than to derive.</li>
<li><b>Special values.</b> If an identity has to hold for all <span class="math">x</span>, try <span class="math">x = 0, 1, −1</span> to knock out options.</li>
<li><b>Sketch first.</b> Root-counting, inequality and area questions are usually one sketch away from the answer.</li>
<li><b>Look at the option structure.</b> If the options differ only in sign or in a factor of 2, you only need to pin down that one detail.</li>
<li><b>Check limiting cases.</b> Ask what happens as <span class="math">x → ∞</span> or when a parameter is 0. That often settles a "which graph" or "which formula" question.</li>
<li><b>Symmetry.</b> Odd and even functions, symmetric limits and cyclic expressions often cut the work in half.</li>
</ul>
<div class="callout tip"><b>In this site:</b> every mock runs on the real timing. Use <span class="kbd">M</span> to flag, <span class="kbd">S</span> to open the scratchpad, and review your time-per-question chart afterwards. Any bar well above the 3:45 line is a question you should have skipped and come back to.</div>`},

{slug:'traps', group:'Start here', title:'Common traps', html:`
<ul>
<li>Dividing both sides by an expression that could be <b>zero</b> or <b>negative</b> (it loses solutions or flips an inequality).</li>
<li>Squaring both sides adds false solutions, so <b>check them in the original equation</b>.</li>
<li><span class="math">√(x²) = |x|</span>, not <span class="math">x</span>.</li>
<li>"Real roots" includes repeated roots, so use <span class="math">b² − 4ac ≥ 0</span>. "Distinct real roots" needs <span class="math">> 0</span>.</li>
<li>An area found by integration is negative below the x-axis. Split the integral at the roots.</li>
<li>A sum to infinity only exists when <span class="math">|r| < 1</span>.</li>
<li><span class="math">log</span> needs a positive argument. Recheck the domain once you've solved.</li>
<li>Trig equations: give <b>every</b> solution in the stated interval and watch for degrees versus radians.</li>
<li>"Necessary" versus "sufficient": write the arrow down before you decide.</li>
<li>The negation of "all are" is "at least one isn't", not "none are".</li>
<li>Quadratic inequality <span class="math">x² > 9</span> gives <span class="math">x < −3</span> <b>or</b> <span class="math">x > 3</span>, not just <span class="math">x > 3</span>.</li>
<li>Read the last line of the question again. Is it asking for the sum of the roots, the number of solutions, or the smallest value?</li>
</ul>`},

{slug:'algebra', group:'Paper 1 knowledge', title:'Algebra & functions', topic:'algebra', html:`
<h3>Indices and surds</h3>
<div class="formula">a<sup>m</sup>·a<sup>n</sup> = a<sup>m+n</sup> <br> (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup> <br> a<sup>−n</sup> = 1/a<sup>n</sup> <br> a<sup>m/n</sup> = (ⁿ√a)<sup>m</sup><br>1/(√a + √b) = (√a − √b)/(a − b)</div>
<h3>Quadratics</h3>
<div class="formula">ax² + bx + c = a(x + b/2a)² − (b² − 4ac)/4a<br>roots: x = (−b ± √(b² − 4ac)) / 2a <br> sum = −b/a <br> product = c/a</div>
<ul><li>Discriminant <span class="math">Δ = b² − 4ac</span>: two real roots if <span class="math">Δ > 0</span>, one repeated root if <span class="math">Δ = 0</span>, none if <span class="math">Δ < 0</span>.</li>
<li>"Positive for all x" means <span class="math">a > 0</span> and <span class="math">Δ < 0</span>.</li>
<li>The vertex is at <span class="math">x = −b/2a</span>. Completing the square gives the minimum or maximum value immediately.</li>
<li>Hidden quadratics: <span class="math">x⁴ − 5x² + 4</span>, <span class="math">2<sup>2x</sup> − 3·2<sup>x</sup> + 2</span>, <span class="math">sin²x + sin x</span>. Substitute <span class="math">u</span>.</li></ul>
<h3>Inequalities</h3>
<ul><li>Multiplying or dividing by a negative flips the sign. Don't multiply by an unknown unless you know its sign. Multiply by its square instead.</li>
<li>For quadratic or polynomial inequalities, find the roots, sketch, and read off the region.</li>
<li><span class="math">|x − a| < b ⇔ a − b < x < a + b</span> and <span class="math">|x − a| > b ⇔ x < a − b</span> or <span class="math">x > a + b</span>.</li></ul>
<h3>Polynomials</h3>
<div class="formula">Factor theorem: f(a) = 0 ⇔ (x − a) is a factor <br> Remainder theorem: remainder of f(x) ÷ (x − a) is f(a)</div>
<ul><li>For a cubic <span class="math">ax³ + bx² + cx + d</span>, the roots satisfy <span class="math">Σα = −b/a</span>, <span class="math">Σαβ = c/a</span> and <span class="math">αβγ = −d/a</span>.</li>
<li>A polynomial of degree n has at most n real roots and at most n − 1 turning points.</li></ul>
<h3>Functions</h3>
<ul><li>The domain is the set of allowed inputs. Watch for √(negative), division by 0 and log(≤ 0).</li>
<li><span class="math">fg(x) = f(g(x))</span>: apply g first.</li>
<li>An inverse exists only for one-to-one functions. Its graph is the reflection in <span class="math">y = x</span>.</li></ul>`},

{slug:'graphs', group:'Paper 1 knowledge', title:'Graphs & transformations', topic:'graphs', html:`
<table class="t"><tr><th>Change</th><th>Effect on y = f(x)</th></tr>
<tr><td>y = f(x) + a</td><td>translate up by a</td></tr>
<tr><td>y = f(x + a)</td><td>translate <b>left</b> by a</td></tr>
<tr><td>y = a f(x)</td><td>vertical stretch, scale factor a</td></tr>
<tr><td>y = f(ax)</td><td>horizontal stretch, scale factor 1/a</td></tr>
<tr><td>y = −f(x)</td><td>reflect in the x-axis</td></tr>
<tr><td>y = f(−x)</td><td>reflect in the y-axis</td></tr>
<tr><td>y = |f(x)|</td><td>reflect the parts below the x-axis upwards</td></tr>
<tr><td>y = f(|x|)</td><td>keep x ≥ 0 and mirror it into x < 0</td></tr></table>
<div class="callout">Changes inside the bracket act on x and work "backwards". Changes outside act on y and work as you'd expect.</div>
<h3>Shapes to know instantly</h3>
<ul><li><span class="math">y = xⁿ</span>: even n is U-shaped, odd n is S-shaped. <span class="math">y = 1/x</span> and <span class="math">y = 1/x²</span> have asymptotes on the axes.</li>
<li><span class="math">y = aˣ</span> passes through (0, 1) with asymptote <span class="math">y = 0</span>. <span class="math">y = log<sub>a</sub>x</span> passes through (1, 0) with asymptote <span class="math">x = 0</span>.</li>
<li>Cubic with a repeated root: the curve touches the axis at that root. With a triple root it has a point of inflection on the axis.</li></ul>
<h3>Counting solutions</h3>
<p>The number of solutions of <span class="math">f(x) = g(x)</span> is the number of intersections of the two graphs. Rearrange so both sides are easy to sketch, for example <span class="math">2ˣ = 3 − x</span> or <span class="math">sin x = x/10</span>.</p>`},

{slug:'coord', group:'Paper 1 knowledge', title:'Coordinate geometry', topic:'coord', html:`
<div class="formula">gradient m = (y₂ − y₁)/(x₂ − x₁) <br> y − y₁ = m(x − x₁) <br> perpendicular: m₁m₂ = −1<br>distance = √((x₂ − x₁)² + (y₂ − y₁)²) <br> midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)</div>
<h3>Circles</h3>
<div class="formula">(x − a)² + (y − b)² = r² <br> x² + y² + 2gx + 2fy + c = 0 has centre (−g, −f) and r = √(g² + f² − c)</div>
<ul><li>A tangent is perpendicular to the radius at the point of contact.</li>
<li>Line meets circle: substitute and look at the discriminant (two points if Δ > 0, tangent if Δ = 0, miss if Δ < 0).</li>
<li>Distance from centre to line versus radius is often faster. The distance from <span class="math">(p, q)</span> to <span class="math">ax + by + c = 0</span> is <span class="math">|ap + bq + c| / √(a² + b²)</span>.</li>
<li>Two circles touch when the distance between centres is <span class="math">r₁ + r₂</span> (externally) or <span class="math">|r₁ − r₂|</span> (internally).</li>
<li>The angle in a semicircle is 90°. The perpendicular from the centre bisects a chord.</li></ul>
<h3>Areas</h3>
<ul><li>Triangle with vertices: area = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|.</li>
<li>Regions defined by inequalities: sketch each boundary and shade. The answer is usually a triangle or trapezium.</li></ul>`},

{slug:'sequences', group:'Paper 1 knowledge', title:'Sequences & series', topic:'sequences', html:`
<h3>Arithmetic</h3>
<div class="formula">u<sub>n</sub> = a + (n − 1)d <br> S<sub>n</sub> = ½n(2a + (n − 1)d) = ½n(first + last)</div>
<h3>Geometric</h3>
<div class="formula">u<sub>n</sub> = ar<sup>n−1</sup> <br> S<sub>n</sub> = a(1 − rⁿ)/(1 − r) <br> S<sub>∞</sub> = a/(1 − r), valid only for |r| < 1</div>
<h3>Useful sums</h3>
<div class="formula">Σ<sub>r=1</sub><sup>n</sup> r = ½n(n + 1) <br> Σ<sub>r=1</sub><sup>n</sup> r² = ⅙n(n + 1)(2n + 1)</div>
<ul><li>Recurrences <span class="math">u<sub>n+1</sub> = f(u<sub>n</sub>)</span>: write out the first 5 or 6 terms. Many TMUA sequences are <b>periodic</b>, so find the period and reduce n mod period.</li>
<li>Telescoping: write the general term as a difference, <span class="math">1/(r(r+1)) = 1/r − 1/(r+1)</span>.</li>
<li>Split a sum into odd and even terms when the sign alternates.</li></ul>
<h3>Binomial expansion (n a positive integer)</h3>
<div class="formula">(a + b)ⁿ = Σ<sub>k=0</sub><sup>n</sup> <sup>n</sup>C<sub>k</sub> a<sup>n−k</sup> b<sup>k</sup> <br> <sup>n</sup>C<sub>k</sub> = n!/(k!(n − k)!)</div>
<ul><li>The term in <span class="math">x<sup>k</sup></span> of <span class="math">(1 + ax)ⁿ</span> is <span class="math">ⁿC<sub>k</sub> a<sup>k</sup> x<sup>k</sup></span>.</li>
<li>Sum of coefficients: put <span class="math">x = 1</span>. Alternating sum: put <span class="math">x = −1</span>.</li></ul>`},

{slug:'trig', group:'Paper 1 knowledge', title:'Trigonometry', topic:'trig', html:`
<table class="t"><tr><th>θ</th><th>0</th><th>30° (π/6)</th><th>45° (π/4)</th><th>60° (π/3)</th><th>90° (π/2)</th></tr>
<tr><td>sin</td><td>0</td><td>½</td><td>√2/2</td><td>√3/2</td><td>1</td></tr>
<tr><td>cos</td><td>1</td><td>√3/2</td><td>√2/2</td><td>½</td><td>0</td></tr>
<tr><td>tan</td><td>0</td><td>1/√3</td><td>1</td><td>√3</td><td>undefined</td></tr></table>
<div class="formula">sin²θ + cos²θ = 1 <br> tan θ = sin θ / cos θ<br>sine rule: a/sin A = b/sin B <br> cosine rule: a² = b² + c² − 2bc cos A <br> area = ½ab sin C<br>arc = rθ <br> sector = ½r²θ (θ in radians)</div>
<h3>Solving equations</h3>
<ul><li>Find the principal value, then use symmetry: <span class="math">sin x = k</span> gives <span class="math">x</span> and <span class="math">180° − x</span>, <span class="math">cos x = k</span> gives <span class="math">±x</span>, and tan repeats every 180°.</li>
<li><span class="math">sin(2x) = k</span> on 0 ≤ x < 360° means solving for 2x on 0 ≤ 2x < 720°, which doubles the number of solutions.</li>
<li>Equations quadratic in sin or cos: substitute and reject values outside [−1, 1].</li>
<li>Never divide by cos x without checking whether cos x = 0 gives solutions.</li></ul>
<h3>Graphs</h3>
<p>sin and cos have period 360° (2π) and range [−1, 1]. tan has period 180° with asymptotes at 90° + 180°k. <span class="math">y = a sin(bx + c) + d</span> has amplitude |a| and period 360°/b.</p>
<div class="callout warn">The ambiguous case of the sine rule: given two sides and a non-included angle, there may be two triangles.</div>`},

{slug:'explog', group:'Paper 1 knowledge', title:'Exponentials & logarithms', topic:'explog', html:`
<div class="formula">y = aˣ ⇔ x = log<sub>a</sub> y<br>log(xy) = log x + log y <br> log(x/y) = log x − log y <br> log(xᵏ) = k log x<br>log<sub>a</sub>a = 1 <br> log<sub>a</sub>1 = 0 <br> change of base: log<sub>a</sub>b = log<sub>c</sub>b / log<sub>c</sub>a = 1 / log<sub>b</sub>a</div>
<ul><li>Solve <span class="math">aˣ = b</span> by taking logs: <span class="math">x = log b / log a</span>.</li>
<li>Equations with <span class="math">4ˣ</span> and <span class="math">2ˣ</span>: let <span class="math">u = 2ˣ</span>, so <span class="math">4ˣ = u²</span>. Reject <span class="math">u ≤ 0</span>.</li>
<li>Compare sizes by converting to a common base or a common power, for example <span class="math">2<sup>300</sup> = 8<sup>100</sup></span> and <span class="math">3<sup>200</sup> = 9<sup>100</sup></span>.</li>
<li>Rough values: <span class="math">log<sub>10</sub>2 ≈ 0.301</span>, <span class="math">log<sub>10</sub>3 ≈ 0.477</span>.</li>
<li>If you see <span class="math">ln</span>, it means <span class="math">log<sub>e</sub></span>, with the same rules.</li></ul>
<div class="callout warn">Always check that every log argument is positive for your final answers. That's the most common TMUA log trap.</div>`},

{slug:'differentiation', group:'Paper 1 knowledge', title:'Differentiation', topic:'differentiation', html:`
<div class="formula">d/dx (xⁿ) = nxⁿ⁻¹ <br> d/dx (af + bg) = af′ + bg′</div>
<ul><li>Rewrite first: <span class="math">√x = x<sup>½</sup></span>, <span class="math">1/x² = x<sup>−2</sup></span>, and expand brackets or split fractions before differentiating.</li>
<li><b>Tangent</b> at <span class="math">x = a</span>: <span class="math">y − f(a) = f′(a)(x − a)</span>. <b>Normal</b>: gradient <span class="math">−1/f′(a)</span>.</li>
<li><b>Stationary points</b>: <span class="math">f′(x) = 0</span>. If <span class="math">f″ > 0</span> it's a minimum, if <span class="math">f″ < 0</span> a maximum. If <span class="math">f″ = 0</span>, check the sign of f′ on either side.</li>
<li><b>Increasing</b> means <span class="math">f′(x) ≥ 0</span> on the interval and <b>decreasing</b> means <span class="math">f′(x) ≤ 0</span>. For "increasing for all x" on a cubic, f′ is a quadratic that must satisfy Δ ≤ 0.</li>
<li><b>Optimisation</b>: write the quantity in one variable, differentiate, set to zero, and check the endpoints of the allowed range.</li>
<li>A cubic has 2 or 0 stationary points (or 1 point of inflection when f′ has a repeated root).</li></ul>
<div class="callout tip">Graph-matching questions: the zeros of f′ are the turning points of f, and where f′ is positive, f is going up.</div>`},

{slug:'integration', group:'Paper 1 knowledge', title:'Integration', topic:'integration', html:`
<div class="formula">∫ xⁿ dx = xⁿ⁺¹/(n + 1) + c &nbsp;(n ≠ −1) <br> ∫<sub>a</sub><sup>b</sup> f′(x) dx = f(b) − f(a)</div>
<ul><li>Area between curve and x-axis = ∫ |f(x)| dx. Split at the roots and add the absolute values.</li>
<li>Area between two curves = ∫ (top − bottom) dx between their intersections.</li>
<li>Finding f from f′ and a point: integrate, then use the point to find c.</li>
<li>Symmetry: for odd f, <span class="math">∫<sub>−a</sub><sup>a</sup> f = 0</span>. For even f, <span class="math">∫<sub>−a</sub><sup>a</sup> f = 2∫<sub>0</sub><sup>a</sup> f</span>.</li>
<li><span class="math">∫<sub>a</sub><sup>b</sup> f = −∫<sub>b</sub><sup>a</sup> f</span> and <span class="math">∫<sub>a</sub><sup>b</sup> f + ∫<sub>b</sub><sup>c</sup> f = ∫<sub>a</sub><sup>c</sup> f</span>.</li>
<li>For modulus or piecewise integrands, split the interval where the expression inside changes sign.</li></ul>
<div class="callout">Many "integration" questions are really graph questions. A sketch with known areas (triangles, rectangles) can replace the integral entirely.</div>`},

{slug:'counting', group:'Paper 1 knowledge', title:'Counting & probability', topic:'counting', html:`
<ul><li>Arrangements of n distinct objects: <span class="math">n!</span>. With repeats: <span class="math">n!/(p!q!…)</span>.</li>
<li>Choosing r from n where order doesn't matter: <span class="math">ⁿC<sub>r</sub></span>.</li>
<li>P(A or B) = P(A) + P(B) − P(A and B). For independent events, P(A and B) = P(A)P(B).</li>
<li>"At least one" is usually easiest as 1 − P(none).</li>
<li>Without replacement: multiply the fractions along the branches, reducing numerators and denominators each time.</li>
<li>Integer and divisibility questions: think in remainders (mod 2, 3, 9), factorise, and use the fact that a square is 0 or 1 mod 4.</li></ul>`},

{slug:'logic', group:'Paper 2 reasoning', title:'Logic & statements', topic:'logic', html:`
<h3>Implication</h3>
<div class="formula">P ⇒ Q &nbsp;("if P then Q") is false only when P is true and Q is false.</div>
<table class="t"><tr><th>Name</th><th>Form</th><th>Equivalent to P ⇒ Q?</th></tr>
<tr><td>Converse</td><td>Q ⇒ P</td><td>No</td></tr>
<tr><td>Inverse</td><td>¬P ⇒ ¬Q</td><td>No (it's equivalent to the converse)</td></tr>
<tr><td>Contrapositive</td><td>¬Q ⇒ ¬P</td><td><b>Yes, always</b></td></tr></table>
<h3>Necessary and sufficient</h3>
<div class="formula">P ⇒ Q means: P is <b>sufficient</b> for Q, and Q is <b>necessary</b> for P.</div>
<ul><li>"P only if Q" means P ⇒ Q.</li><li>"P if Q" means Q ⇒ P.</li><li>"P if and only if Q" means both directions (P ⇔ Q): necessary and sufficient.</li><li>"P unless Q" means ¬Q ⇒ P.</li></ul>
<div class="callout tip"><b>Method:</b> translate each condition into a set or interval. "A is sufficient for B" is the same as A ⊆ B. For example, x > 3 is sufficient for x² > 4 but not necessary.</div>
<h3>Negation</h3>
<table class="t"><tr><th>Statement</th><th>Negation</th></tr>
<tr><td>For all x, P(x)</td><td>There exists x such that not P(x)</td></tr>
<tr><td>There exists x with P(x)</td><td>For all x, not P(x)</td></tr>
<tr><td>P and Q</td><td>not P or not Q</td></tr>
<tr><td>P or Q</td><td>not P and not Q</td></tr>
<tr><td>P ⇒ Q</td><td>P and not Q</td></tr></table>
<ul><li>Order of quantifiers matters: "for every x there is a y" is not the same as "there is a y for every x".</li>
<li>To show "for all" is false you need one counterexample. To show "there exists" is false you must rule out every case.</li></ul>`},

{slug:'proof', group:'Paper 2 reasoning', title:'Proof & finding errors', topic:'proof', html:`
<h3>Methods</h3>
<ul><li><b>Direct:</b> start from the hypothesis and deduce the conclusion.</li>
<li><b>Contrapositive:</b> prove ¬Q ⇒ ¬P instead.</li>
<li><b>Contradiction:</b> assume the statement is false and derive something impossible. Classic examples are √2 being irrational and there being infinitely many primes.</li>
<li><b>Counterexample:</b> one example where the hypothesis holds and the conclusion fails disproves a "for all" claim.</li>
<li><b>Exhaustion and cases:</b> split into odd and even, or positive, zero and negative, and cover every case.</li>
<li><b>Induction</b> (base case plus inductive step) can appear in proof-ordering questions.</li></ul>
<h3>Spotting the error</h3>
<p>Go through the proof line by line and ask whether each line follows from the ones before it for every allowed value. The usual errors are:</p>
<ul><li>dividing by something that could be zero</li><li>square-rooting both sides and losing the ± (or squaring and gaining false solutions)</li><li>multiplying an inequality by something that could be negative</li><li>assuming what you're trying to prove, or proving the converse instead</li><li>generalising from examples ("true for n = 1, 2, 3, so true for all n")</li><li>misusing log or index laws, such as log(a + b) ≠ log a + log b or √(a + b) ≠ √a + √b</li><li>treating "x² = y² ⇒ x = y" as valid</li></ul>
<div class="callout warn">A line can be <b>true but not justified</b>. TMUA asks which step is the first one that doesn't follow, not which statement is false.</div>`},

{slug:'p2types', group:'Paper 2 reasoning', title:'Paper 2 question types', topic:'logic', html:`
<ul>
<li><b>"Which of I, II, III must be true?"</b> Test each statement separately. One counterexample kills a statement. Then match the result to the option list (I only, I and III only, and so on).</li>
<li><b>"Which is a counterexample to…?"</b> A counterexample must satisfy the hypothesis and fail the conclusion. Check both parts.</li>
<li><b>"Which is necessary / sufficient?"</b> Turn each condition into a set and compare with ⊆.</li>
<li><b>"Put the lines of the proof in order"</b>: find the first line (it usually uses only the hypothesis) and the last line (the conclusion), then link the middle.</li>
<li><b>"Which is the negation of…?"</b> Swap ∀ and ∃, negate the inner statement, and remember that ¬(P ⇒ Q) = P ∧ ¬Q.</li>
<li><b>"How many of the following are true?"</b> Count carefully and look for statements that are vacuously true.</li>
<li><b>Paper 1 maths in disguise:</b> about half of Paper 2 is ordinary maths with a reasoning twist. Don't overthink those.</li>
</ul>`},

{slug:'formulas', group:'Revision', title:'Formula sheet', html:`
<table class="t">
<tr><th>Topic</th><th>Formula</th></tr>
<tr><td>Quadratic roots</td><td class="math">x = (−b ± √(b² − 4ac))/2a</td></tr>
<tr><td>Completing the square</td><td class="math">x² + bx = (x + b/2)² − b²/4</td></tr>
<tr><td>Arithmetic sum</td><td class="math">S<sub>n</sub> = ½n(2a + (n − 1)d)</td></tr>
<tr><td>Geometric sum</td><td class="math">S<sub>n</sub> = a(1 − rⁿ)/(1 − r), S<sub>∞</sub> = a/(1 − r)</td></tr>
<tr><td>Binomial</td><td class="math">(1 + x)ⁿ = 1 + nx + n(n − 1)x²/2! + …</td></tr>
<tr><td>Circle</td><td class="math">(x − a)² + (y − b)² = r²</td></tr>
<tr><td>Perpendicular lines</td><td class="math">m₁m₂ = −1</td></tr>
<tr><td>Trig identity</td><td class="math">sin²θ + cos²θ = 1</td></tr>
<tr><td>Cosine rule</td><td class="math">a² = b² + c² − 2bc cos A</td></tr>
<tr><td>Triangle area</td><td class="math">½ab sin C</td></tr>
<tr><td>Arc / sector</td><td class="math">s = rθ, A = ½r²θ</td></tr>
<tr><td>Log laws</td><td class="math">log ab = log a + log b, log aᵏ = k log a</td></tr>
<tr><td>Derivative</td><td class="math">d(xⁿ)/dx = nxⁿ⁻¹</td></tr>
<tr><td>Integral</td><td class="math">∫xⁿ dx = xⁿ⁺¹/(n + 1) + c</td></tr>
<tr><td>Sum of first n integers</td><td class="math">n(n + 1)/2</td></tr>
<tr><td>Sum of first n squares</td><td class="math">n(n + 1)(2n + 1)/6</td></tr>
</table>`},

{slug:'flashcards', group:'Revision', title:'Rapid-recall flashcards', html:`
<p class="muted">Click a card to flip it.</p>
<div class="grid g3">
${[
['Contrapositive of P ⇒ Q','¬Q ⇒ ¬P (equivalent)'],
['"P only if Q"','P ⇒ Q'],
['Negate "∀x, P(x)"','∃x such that ¬P(x)'],
['Negate P ⇒ Q','P and not Q'],
['x² + bx + c > 0 for all x','b² − 4c < 0'],
['Sum to infinity exists when…','|r| < 1'],
['sin 60°','√3 / 2'],
['tan 30°','1/√3'],
['Period of sin(3x)','120° (2π/3)'],
['log<sub>a</sub> b · log<sub>b</sub> a','1'],
['Turning points of a cubic','0 or 2 (or one inflection)'],
['Tangent to a circle is…','perpendicular to the radius'],
['f(x + 2) moves the graph','2 to the LEFT'],
['Area below the x-axis integrates to','a negative number'],
['√(x²) =','|x|'],
['P(at least one)','1 − P(none)'],
['Sufficient for x² > 4?','x > 3 (not necessary)'],
['Necessary for x > 3?','x > 0 (not sufficient)']
].map(([f,b])=>`<div class="flashcard"><div class="in"><div class="f">${f}</div><div class="b">${b}</div></div></div>`).join('')}
</div>`}
];
