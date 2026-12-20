// Generated from the repository README and CITATION.cff; used for page metadata and structured data.
export const settlingProject = {
  "title": "Observed vs Theoretical Settling Velocity",
  "slug": "observed-vs-theoretical-settling-velocity",
  "repo": "https://github.com/mahamudSES/observed-vs-theoretical-settling-velocity",
  "notebook": "https://colab.research.google.com/assets/colab-badge.svg",
  "summary": "A reproducible educational workflow for comparing observed velocities against Stokes-law calculations using Python.",
  "notice": "All observations and treatment densities are synthetic. No original research measurements are included.",
  "keywords": [
    "microplastics",
    "soil aggregates",
    "settling velocity",
    "Stokes law",
    "synthetic data",
    "Python",
    "reproducible research"
  ],
  "figures": [
    {
      "file": "feret_stokes.png",
      "url": "/images/observed-vs-theoretical/feret_stokes.png",
      "width": 5338,
      "height": 2040,
      "alt": "Feret diameter vs settling velocity",
      "caption": "Figure 1. Relationship between Feret diameter and settling velocity in (A) freshwater and (B) seawater. Points represent synthetic observations, solid lines represent fitted linear trends, and dashed lines represent Stokes' law predictions. Both axes are logarithmically scaled."
    },
    {
      "file": "exp_vs_theo_by_size_range.png",
      "url": "/images/observed-vs-theoretical/exp_vs_theo_by_size_range.png",
      "width": 5833,
      "height": 2867,
      "alt": "Observed versus calculated",
      "caption": "Figure 2. Comparison of synthetic observed and Stokes-predicted settling velocities across particle size classes and treatments in freshwater and seawater. The dashed line represents the 1:1 relationship."
    },
    {
      "file": "Normal_OF_Heatmap.png",
      "url": "/images/observed-vs-theoretical/Normal_OF_Heatmap.png",
      "width": 7092,
      "height": 2670,
      "alt": "Mean individual ratio",
      "caption": "Figure 3. Heatmap of mean individual velocity ratios (calculated/observed) across particle size classes and treatments in freshwater and seawater."
    },
    {
      "file": "D50_OF_Heatmap.png",
      "url": "/images/observed-vs-theoretical/D50_OF_Heatmap.png",
      "width": 7092,
      "height": 2670,
      "alt": "Median-based ratio",
      "caption": "Figure 4. Heatmap of median-based velocity ratios, calculated using the Stokes-predicted velocity at the median Feret diameter (D50) divided by the median synthetic observed velocity."
    }
  ]
} as const;
