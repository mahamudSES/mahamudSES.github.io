# Showing the settling-velocity card and page again

Everything is still in the repository; it is only switched off.

1. In `src/data/features.js` change `showSettlingProject` to `true`.
2. In `public/sitemap.xml` add back, before `</urlset>`:

```
  <url><loc>https://mahamudses.github.io/observed-vs-theoretical-settling-velocity/</loc></url>
```

3. In `public/llms.txt` add the first line under the CV links, and replace the existing "Observed vs. theoretical settling velocity" bullet (it currently links straight to GitHub) with the second:

```
- [Observed vs. theoretical settling velocity](https://mahamudses.github.io/observed-vs-theoretical-settling-velocity/): README of an educational Python workflow comparing synthetic observed velocities with Stokes-law calculations. All data are synthetic.
- [Observed vs. theoretical settling velocity](https://mahamudses.github.io/observed-vs-theoretical-settling-velocity/): educational Python workflow using synthetic data, not experimental validation. Source: https://github.com/mahamudSES/observed-vs-theoretical-settling-velocity
```

4. Run `npm test`, commit and push.
