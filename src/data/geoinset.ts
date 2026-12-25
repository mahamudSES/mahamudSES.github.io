export const geo = {
  title: 'GeoInset Bangladesh',
  path: '/projects/geoinset-bangladesh/',
  repo: 'https://github.com/mahamudSES/geoinset-bangladesh',
  colab: 'https://colab.research.google.com/github/mahamudSES/geoinset-bangladesh/blob/main/GeoInset_Bangladesh.ipynb',
  description: 'Map sampling sites in Bangladesh from coordinates or a CSV file. Compare three examples with Sentinel-2 imagery and district and country insets.',
  examples: [
    { id: 'karnaphuli', name: 'Karnaphuli estuary', points: 'Four sampling points', note: 'Four sites where the Karnaphuli River meets the Bay of Bengal.' },
    { id: 'kirtonkhola', name: 'Kirtonkhola River', points: 'Four sampling points', note: 'Four river sites near Barishal, shown in their district and national context.' },
    { id: 'barishal', name: 'Barishal city', points: 'One illustrative point', note: 'A single urban location illustrates how the map is framed around one point. This site was not field-verified.' },
  ],
};
export const mapPath = (id: string, input = false) =>
  '/images/geoinset/' + id + (input ? '-input.png' : '.jpg');
