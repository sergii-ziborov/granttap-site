# Season

The New Year dress of the landing page: a garland above the header, light snow
and one greeting line. `newYearOf(now)` turns it on from 23 December to
14 January (UTC) and off again by itself, so nothing has to be removed by hand.
The garland is `aria-hidden`, takes no clicks, and stands still when the visitor
asks for reduced motion. `HomeView.tsx` is the only page that uses it.
