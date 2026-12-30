# Connect AI GPU edge review

Original captures from commit `19f7ca4f92969428f600b4ecfe261cb25fab4903`, on Chrome with Apple M1 Max Metal rendering at 390 × 900 CSS pixels and device scale factor 1. The **local** and **online** PNGs are the original unmodified tablist screenshots.

| Theme | Mode | Active tab | Image | Original RGB differences |
| --- | --- | --- | --- | --- |
| Gothic | Dark | Install | 318 × 44 | Four corner pixels at (316,0), (317,1), (317,42), (316,43). Local (38,43,47), online (37,43,47). |
| 0009 | Light | AI prompt | 336 × 39 | Top row, x = 176 through 335. Local (241,241,243), online (241,241,242). |

The 0009 tablist measured 38 CSS pixels high and started at y = 220.5. The element screenshot included both partial boundary rows. Repeated local element captures reproduced the 160-pixel change. Gothic had equal measured geometry and styles, and eight fresh local/public controls matched. Fixed software rendering matched exactly in both cases. These files document the original observations. The live regression compares every pixel, including these coordinates, and fails for any difference.
