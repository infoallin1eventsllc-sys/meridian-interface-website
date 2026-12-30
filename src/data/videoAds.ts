/**
 * The video ads shown in the Portfolio ("See video ads" on the home page).
 *
 * Each is an ad Meridian made for one kind of business, to show that business what we
 * build. They are not client work and the page does not say they are. One per kind of
 * business: the colour variants of an ad are left out so nothing is shown twice.
 *
 * Files live in /public/video/ads: a 720 x 1280 film and its cover (the film's own first
 * frame, which is the cover baked into every ad). Nothing loads until a visitor presses play.
 */
export interface VideoAd {
  id: string;
  /** Who the ad speaks to; the tile's label. */
  for: string;
  /** The ad's own opening line, for screen readers and the player's title. */
  title: string;
  seconds: number;
}

export const VIDEO_ADS: VideoAd[] = [
  { id: 'price-startup',   for: 'New businesses',                  title: "You started the business. Now, let's get it noticed.", seconds: 48 },
  { id: 'lineup-niche',    for: 'Salons, barbers and spas',        title: 'Running a business? Five tools, one studio.',           seconds: 32 },
  { id: 'price-auto-blue', for: 'Auto repair, tires and detailing', title: 'Know the price first.',                                 seconds: 32 },
  { id: 'price-home',      for: 'Plumbing, heating and electrical', title: 'Know the price first.',                                 seconds: 32 },
  { id: 'lineup-arena',    for: 'Kitchen and bath remodelers',     title: 'Running a business? Five tools, one studio.',           seconds: 32 },
  { id: 'lineup-coast',    for: 'Real estate and custom homes',    title: 'Running a business? Five tools, one studio.',           seconds: 32 },
  { id: 'price-ink',       for: 'Landscaping and lawn care',       title: 'Know the price first.',                                 seconds: 32 },
  { id: 'day',             for: 'Restaurants, bakeries and cafes', title: 'What if your business kept working all day?',           seconds: 34 },
  { id: 'event-package',   for: 'Weddings and parties',            title: 'Planning an event?',                                    seconds: 29 },
  { id: 'event-citrus',    for: 'Event planners',                  title: 'Planning an event?',                                    seconds: 31 },
  { id: 'price-fashion',   for: 'Clothing brands',                 title: "You made the clothes. Now, let's get them seen.",      seconds: 42 },
  { id: 'price-staffing',  for: 'Staffing agencies',               title: "You fill the jobs. Now, let's fill your pipeline.",    seconds: 49 },
];

export const adFilm = (ad: VideoAd) => `/video/ads/${ad.id}.mp4`;
export const adCover = (ad: VideoAd) => `/video/ads/${ad.id}.jpg`;
export const adLength = (ad: VideoAd) => `${Math.floor(ad.seconds / 60)}:${String(ad.seconds % 60).padStart(2, '0')}`;
