/** Editorial photography (Unsplash). Each <Photo> has a tonal fallback if one fails to load. */
const u = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMAGES = {
  heroPortrait: u("photo-1494790108377-be9c29b29330", 1200),
  camera: u("photo-1516035069371-29a1b244cc32", 800),
  landscape: u("photo-1506744038136-46273834b3fb", 1600),
  portrait2: u("photo-1517841905240-472988babdf9", 1000),
  group: u("photo-1529156069898-49953e39b3ac", 1400),
  travel: u("photo-1469474968028-56623f02e42e", 1400),
};
