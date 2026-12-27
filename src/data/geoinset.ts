export const geo = {
  title: 'GeoInset Bangladesh',
  searchTitle: 'GeoInset Bangladesh | Free Research Sampling Map Generator',
  version: '1.4.0',
  releaseDate: '2026-12-25',
  author: 'Md Mahamud Hasan',
  keywords: ['no-code map generator', 'free study area map generator', 'research sampling location maps', 'study area maps', 'Bangladesh GIS', 'Google Earth Engine', 'Sentinel-2', 'locator insets', 'Python', 'Google Colab'],
  path: '/projects/geoinset-bangladesh/',
  repo: 'https://github.com/mahamudSES/geoinset-bangladesh',
  webApp: 'https://mahamudses.github.io/geoinset-bangladesh/',
  colab: 'https://colab.research.google.com/github/mahamudSES/geoinset-bangladesh/blob/main/GeoInset_Bangladesh.ipynb',
  description: 'Create Bangladesh research sampling and study area maps online from coordinates or CSV. Free no-code web app; editable Python and Google Colab v1.4 also available.',
  summary: 'GeoInset Bangladesh is an open-source study area and research sampling map generator for Bangladesh. Enter a title and one or more WGS84 coordinates, or import a CSV file, to create a satellite map with district and country locator insets, legend, north arrows and scale bars. Use the free browser-based web app without coding or Earth Engine authentication, or customize the original Python notebook in Google Colab v1.4.',
  sources: [
    { name: 'Sentinel-2 Surface Reflectance Harmonized', url: 'https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED', purpose: '10 m RGB satellite imagery from the 2024 selection window' },
    { name: 'geoBoundaries v6 ADM2', url: 'https://developers.google.com/earth-engine/datasets/catalog/WM_geoLab_geoBoundaries_600_ADM2', purpose: 'Administrative district and country context (CC BY 4.0)' },
    { name: 'JRC Global Surface Water v1.4', url: 'https://developers.google.com/earth-engine/datasets/catalog/JRC_GSW1_4_GlobalSurfaceWater', purpose: 'Historical water occurrence, 1984–2021' },
    { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', purpose: 'Before-map previews (ODbL)' },
  ],
  examples: [
    { id: 'karnaphuli', name: 'Karnaphuli estuary', points: 'Four sampling points', note: 'Four example locations at the Karnaphuli–Bay of Bengal estuary in Chattogram, Bangladesh.' },
    { id: 'kirtonkhola', name: 'Kirtonkhola River', points: 'Four sampling points', note: 'Four example locations along the Kirtonkhola River in Barishal, Bangladesh, shown in their district and national context.' },
    { id: 'barishal', name: 'Barishal city', points: 'One illustrative point', note: 'A single urban location in Barishal city, Bangladesh, illustrates how the map is framed around one point. This site was not field-verified.' },
  ],
};
export const mapPath = (id: string, input = false) =>
  '/images/geoinset/' + id + (input ? '-input.png' : '.jpg');

export const mapAlt = (site: (typeof geo.examples)[number], input = false) =>
  site.name + ', Bangladesh: ' + site.points.toLowerCase() +
  (input ? ' marked on OpenStreetMap' : ' on a generated Sentinel-2 study area map with district and Bangladesh locator insets');
