# Group presentations

[Launch the app](https://visual-algebra.github.io/presentations/) · [Visual Algebra gallery](https://visual-algebra.github.io/)

Open [Group presentations.html](dist/Group%20presentations.html) in a browser. This is the entire app, including the fonts. It works offline. The [development page](index.html) runs directly from the source files.

## Home and presentation player

Select **Groups** from any screen to choose among all 93 groups, or pick a featured group on the home page. The 336 presentations include changes of generators, short presentations, redundant equations and hidden groups. Select a presentation to start at its free group. Drag equations or use the arrows to rearrange unapplied steps.

- **Manual** applies one equation with **Next relation**.
- **Animate** has a **Pause between steps** slider above the graph. Set it anywhere from 0 to 4 seconds without changing the motion itself. Play, pause, resume or play the sequence again. Undo pauses playback and backs up one step. Reset returns to the free group with the chosen ordering. The full history remains available until a new step replaces the redo branch.
- **Animate moves** slides the visible neighborhood around you as you walk. On complete graphs a marker follows the edges. The identity is gold, your position is mint, and other group vertices are gray.
- **Animate collapse** tracks old vertices to their images when adding equations. Both animation options start on unless your system requests reduced motion.
- **View Cayley graph** lets you inspect and walk the final graph at any step. **Back to step** returns to the current presentation with its history intact.
- **Highlight merges** turns on a short colored preview before each animated collapse. Each set of visible vertices that will merge gets its own color for that step. This option starts off.
- **Color nodes** gives words the same color when they reach the same element of the final group. In **D₃ → Standard**, compare f and f⁻¹ on the free tree. Select blue to follow their images, turn on **Original words**, then apply f² = e. In Free play, choose a group for the colors. If an active relation fails in that group, coloring pauses until the map is well defined again.
- **Layout** appears for C₆ and C₁₂ with independent generators of coprime orders. Switch between Circle and Grid without changing the edges. With C₆, try Rings and compare with D₃. The inner red cycle reverses only in D₃.
- **Expand** keeps playback controls available. Select **Home** in the header to return to the activity directory.

Try **Dic₆ → Three essential relations**. Removing r⁶ = 1 leaves a group of order 24. Removing s² = r³ allows s to have infinite order. Removing sr = r⁵s leaves a group mapping onto C₃ ∗ C₂. Compare **Two relations**. Conjugation by s there inverts r, so the shared power r³ = s² forces r³ = r⁻³. Writing r⁵ instead of r⁻¹ makes the order-six relation essential.

A lesson to try is **Dic₆ → Four relations**. Apply the shared power last to get 24 vertices just before the final collapse. Then reset and bring the last two equations to the front. Which steps now leave the graph unchanged?

## Finding a group

Search by name or order in **Groups**. The player includes all 91 groups in the Small Groups Explorer admitting a generating pair, plus A₅ and C₂³. Even cyclic groups use a pair here, with one generator expressible in terms of the other. V₄ and the alternating and symmetric group examples use e. Dihedral groups and most other examples use 1. Both inputs are accepted.

- Search **24** to compare the two groups obtained by dropping different Dic₆ relations. In **C₃ ⋊ C₈**, choose the second presentation. In **C₆ ⋊ C₄**, also known as Dic₆ × C₂, choose the first.
- Compare **D₄ → Standard** and **Positive power**. Remove the rotation period. Does writing r³ instead of r⁻¹ matter now?
- **SL₂(ℤ₃)** has six presentations. Try the braid relation and the presentation with two shared powers.
- **S₄** has seven two-generator presentations, covering all generating pairs up to an automorphism and swapping colors. Compare the truncated cube, truncated octahedron and rhombicuboctahedron.

### Three generators

The first row in **Groups** opens four guided presentations on the free group F₃. Use the green buttons to walk the third generator in either direction. Free play starts at F₂ and also offers F₁ and F₃.

- **C₂³ · Cube** uses three coordinate flips. Make two commute and find the new squares.
- **S₄ · Permutahedron** uses (34), (23) and (12). Compare its squares and hexagons with the two-generator truncated octahedron.
- **S₄ · Nauru graph** uses (14), (13) and (12). Apply the three involution relations and all three hexagon relations first. The resulting honeycomb is infinite. Adding (abac)² = e gives the 24-vertex Nauru graph.
- [**S₄ × C₂ · Truncated cuboctahedron**](https://visual-algebra.github.io/presentations/#player/s4xc2/3/3d) uses three mirrors. In the preview or after the final step, choose **Layout** to look down an octagon, hexagon or square. Select **3D** and drag to rotate, or use **Turn** and **Tilt**. **Expand** gives you more room.

The player shows neighborhoods of radius 2 or 3 in the free group. After the involution relations it can show larger neighborhoods for mirror groups. If a different order produces an intermediate presentation the solver cannot identify, the app reports the limits of the partial graph.

## First experiments

- In **Free play**, choose **1**, **2** or **3** under **Generators**. Each choice keeps its own history until you reload. On the integer line, color by C₆ and add `a6`. What happens to a³ and a⁻³? Try adding `a4` and look for the greatest common divisor. With three generators, try `a2,b2,c2` followed by `ab=ba,ac=ca,bc=cb` to build the cube.
- **Two-generator Free play** begins with ⟨a, b | ∅⟩. Try `a^3`, `b^2`, then `ba=a^-1b`. Toggle the power of a. Which side of the graph keeps growing?
- **Explore → Collapse to {e}** has six puzzles, each with a proof. Start with Conjugate squares. Enable either equation first, predict the effect of the other, then try the reverse order. In **Two clocks**, choosing different pairs first gives intermediate orders 6, 24 and ∞.
- **Explore → More experiments** includes a grid, two involutions, a redundant triangle relation, a cyclic group of order ten million and the triangle presentation of A₅.
- **Challenges → Build a target** offers 24 marked graphs, including two generating pairs for D₄. Inspect a target, walk a loop and choose **Use relation** to put it in the editor. A second word to a labelled endpoint also gives an equation. Invalid equations highlight both endpoints and leave the presentation intact.
- **Challenges → Remove relations** includes six sets. The triangle, braid and quaternion examples have minimal subsets of different sizes. Try to find both sizes before reading the solution.
- **Open in free play** copies the equations and their on/off states into the unrestricted editor. The first generator becomes a and the second becomes b.

**History** records the equation, full active presentation, group name when recognized, and order at each step. Click a step to revisit it. An edit after undo starts a new branch and replaces the redo steps. Reset adds a step, so you can compare attempts. Each activity keeps its own history until the page is reloaded. **Export** saves the current activity as plain text with explanations. Solved markers use local browser storage when available.

## Reading and entering words

**Back** returns to the previous screen. **Undo** reverses a presentation step. The backspace button in **Walk** retracts a single move.

**Left to right** is the default. Select it to switch to **Right to left**. A move by x from g then reads xg instead of gx. Walking a followed by b reads ba instead of ab. The graph, visited vertex and equations stay mathematically the same. The app remembers the convention. Written proofs and hints use left-to-right notation, with a reminder when you switch.

Solid lines without an arrow are involutions. Dashed edges continue outside the displayed neighborhood. Select a vertex or use the walk buttons. Drag to pan. Zoom changes the scale, while radius changes the number of steps being considered. Expand keeps the relation input available in the editable modes.

Use `e` or `1`, parentheses, superscripts or integer powers such as `a^-2`. A word on its own is set equal to e. Enter multiple equations with commas, or try `a^2=b^3=(ab)^5=e`. The whole entry is validated before it is committed. Each equality counts separately and gets a history entry. The editor accepts 16 equations and 128 expanded letters per side. A single generator power set equal to e supports exponents up to 50,000,000.

## Teaching minimality

A relation is redundant precisely when its relator is already trivial in the group presented by the others. Click its status in free play to inspect the result of removing it. Recheck after each deletion. Two relations that are individually redundant may be indispensable as a pair.

**Minimal** means no proper subset suffices for these marked generators. Each one-deletion test must prove a change. **Minimum** means no shorter list of equations works. For a finite target with two formal generators, two equations are a global minimum whenever they suffice. A single equation imposes at most one independent condition on the two exponent sums, so the abelianization would still be infinite. For larger lists the app distinguishes the smallest subset of the supplied list from a global minimum.

### A triangle with two answers

The three equations r³ = e, f² = e, rf = fr⁻¹ are minimal. Dropping any one gives an infinite group. The pair f² = e, rf = fr² also presents D₃. Conjugating r by f twice gives r = r⁴, hence r³ = e. Both answers are available in the same removal challenge.

### Dic₆ in the course convention

Here Dic₆ has order 12. Begin with r⁶ = e, s⁴ = e, rsr = s and r³ = s². The last two suffice. Conjugating by s inverts r but fixes r³ = s². Consequently r³ = r⁻³ and s⁴ = r⁶ = e. Each word reduces to a power of r followed by at most one s. The verified table distinguishes all 12 elements.

Removing r³ = s² from the four leaves C₆ ⋊ C₄ of order 24, with the second generator acting by inversion. Removing rsr = s instead leaves the amalgamated product of C₆ and C₄ over their involutions. Killing the shared involution gives C₃ ∗ C₂, proving infinitude.

The order-24 group in **Three essential relations** is different. With s² = r³ and sr = r⁵s, conjugating r³ by s gives r¹⁵ = r³, hence r¹² = 1. All words reduce to rⁱ or rⁱs, and the verified table has 24 vertices. Thus r has order 12 and s has order 8. The element x = r⁴ has order three, s inverts x, and r = xs⁻². This identifies C₃ ⋊ C₈.

By comparison, in **Four relations** without r³ = s² the central involution r³ splits off. The subgroup generated by r² and s is Dic₆. Together they give Dic₆ × C₂, with no element of order eight.

### Conjugate squares

From ab = b²a we have aba⁻¹b⁻¹ = b. From ba = a²b we have bab⁻¹a⁻¹ = a. The two commutators are inverses, so the generators are inverses. They commute, and the first equation now gives b = b². Thus b = a = e.

## What the search establishes

The editor accepts arbitrary equations in free play. It never filters free play through the catalog. For a target challenge, evaluating every equation in the target supplies a surjection onto that marked group. If the computed finite order agrees, the surjection is an isomorphism.

- The engine recognizes several exact normal forms including free products, cyclic and abelian quotients, some cyclic extensions, central amalgams and the braid relation. Abelian orders use the lattice of exponent sums. The app can certify ⟨a,b | a¹⁰⁰⁰⁰⁰⁰⁰ = e, b = e⟩ without allocating ten million vertices.
- For other presentations a bounded Todd–Coxeter search enumerates the regular action. It identifies only forced coincidences. A completed table must have mutually inverse moves and all relators must close from every vertex. Finite names use normal forms or explicit identification, including searches for isomorphisms with catalog tables. An order alone does not justify a name.
- An infinite quotient can certify infinitude even when equality of arbitrary words remains unresolved. A partial graph then shows only proved coincidences. Further identifications may exist. If neither conclusion is established the order reads **unknown**. The general obstruction is the [undecidability of triviality for finite presentations](https://mathtube.org/sites/default/files/lecture-notes/bridsonPIMS2015up%20copy.pdf).
- Full graphs are shown through order 128. Local views have radius 2–5, up to 16 on the integer line, or 2–3 for provisional graphs. Mixed three-generator presentations with very large powers may produce partial graphs. The regular-action search is bounded by 1,600 allocated rows and a weighted scan budget. Workers have a time limit and are cancelled on new edits. A timeout, incomplete table, unsupported large-power combination or unchanged local picture never proves infinitude.
- A result marked **Unknown** in a deletion test means that the app has no proof either way. The app does not solve the unrestricted shortest-presentation problem.

## Development

- `sequences.js` provides the presentations for the player. `triples.js` checks the three-generator actions and positions their vertices. `motion.js` interpolates graph neighborhoods, carries vertices through quotients and follows moves on complete graphs.
- With the Small Groups Explorer checked out as `../small-groups`, `node test/explorer.cjs` checks coverage, isomorphisms and every ordered generating pair of S₄.
- `node test/ranks.cjs` checks the one- and three-generator solvers. `node test/playground-browser.cjs` exercises switching ranks, color options, direct previews, playback and layouts.
- `node test/triples.cjs` checks all 320 subsets of the guided triples. `node test/triples-browser.cjs` exercises the guided graphs and the rotatable solid.
- `node test/player.cjs` verifies the 332 generating pairs by isomorphism and the four triples by checking every colored move. `node test/player-browser.cjs` checks the home page, playback and animated walks in Chrome.

- `projection.js` evaluates signed words in the final marked group. `node test/visuals-browser.cjs` checks the coloring, thumbnails, layouts and both order-24 examples in Chrome.
- `algebra.js` implements parsing, exact normal forms, enumeration, local graphs, isomorphism checks and relation tests.
- `catalog.js` contains the activities and their solutions. `graph.js` lays out and draws the graphs. `app.js` handles the editor, worker, history and walking.
- `node portable.cjs` rebuilds the single-file app. The math fonts and license come from the Visual Algebra n-gon project. The presentation editor follows its signed-word and inverse-edge conventions.
- `node test/algebra.cjs` checks all targets, every puzzle and trim subset, and compares normal forms with independent table enumeration.
- With Playwright and Chrome available, `node test/browser.cjs` checks the offline build. Pass `index.html` to test the source page. `node test/screens.cjs` captures desktop and mobile previews on macOS.

## Explore → Hidden groups

The eight examples in `studies.js` start with all equations off. Try a different order after a reset. **Reveal the group** opens the explanation at any time.

| Equations | Group | Useful observation |
| --- | --- | --- |
| ab = b³a, ba = a³b | Q₈ | Compare the two commutators. Their being inverses makes the common square central. |
| a² = b³, a³ = b² | C₅ | Dividing gives a = b⁻¹. |
| aba = bab, a² = e | D₃ | The generators are conjugate. |
| a² = b³, (ab)² = a² | Dic₆ | Cancelling the first a gives bab = a. |
| ba = a²b, b³ = e | C₇ ⋊ C₃ | Conjugating three times makes a = a⁸. |
| (ab)² = (ab²)³ = (abab²)ⁿ = e for n = 3, 4, 5 | A₄, S₄, A₅ | Use x = ab, y = ab². Recover b = x⁻¹y and a = xb⁻¹. |

## Explore → Cayley or not?

The vertex numbers are positions. In a Cayley graph, gu = gv implies u = v by cancellation. Agreement at any one start therefore implies agreement everywhere. The failure test is about a given decoration. A different coloring of the truncated tetrahedron, for instance, can realize A₄.

Select a fraction to test a path equality without imposing it. Green vertices mark starts where the paths agree. Choose a numbered start and press **Trace**. Check the equation to impose it globally on the separate presentation. **Show mergers** verifies a map from the original vertices onto the computed vertices by propagating the image of vertex 1 along every colored move and checking all revisits. The two polyhedral activities use the three original colors and a free group of rank three. Their equation lists are fixed. Free play still uses two generators.

| Graph | Test | Agreement | Group after all listed equations |
| --- | --- | --- | --- |
| Petersen | rs = sr³ | 5 of 10 | C₂ |
| Crossed square rows | rf = fr | 2 of 8 | C₂ |
| Seven spokes · step 2 | r²s = sr | 7 of 14 | C₂ |
| Seven spokes · step 3 | r³s = sr | 7 of 14 | C₂ |
| Truncated tetrahedron | abc = e | 4 of 12 | V₄ |
| Five tangled squares | All listed equations | 20 of 20 | C₅ ⋊ C₄ |
| Dodecahedron | ababc = e | 4 of 20 | {e} |

For Petersen, compare starts 1 and 6. For the dodecahedron, impose the three involutions first. The three pentagon words then take the group through D₄, C₂ and {e}. Try the three pentagon words alone to see C₅ instead.

Run `node test/direction-browser.cjs` for navigation and reading direction. Run `node test/studies.cjs` for the algebra and diagrams and `node test/studies-browser.cjs` for the interactive checks in Chrome.
