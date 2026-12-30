/**
 * The video ads shown in the Portfolio ("See video ads" on the home page).
 *
 * Each is an ad Meridian made for one kind of business, to show that business what we
 * build. They are not client work and the page does not say they are.
 *
 * THE SOURCE IS OTIS'S AD LIST, not the email list. Every film here is the finished
 * version on his numbered ad list (the "Meridian product ads" page), matched by its
 * sha256 before it was converted; the record is `system/promo-ad/ad-list.json` in the
 * all-in-1-events-2 repository. On 30 Dec 2026 four older versions were put here from
 * the January email list by mistake. Before adding or replacing an ad, check that file.
 * Left out: the plain colour variants (his ads 2, 8 and 16) and ad 20, whose voice is
 * not recorded yet.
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
  { id: 'price-startup',  for: 'New businesses',                   title: "You started the business. Now, let's get it noticed.",           seconds: 48 },
  { id: 'lineup-niche',   for: 'Salons, barbers and spas',         title: 'Running a business? Five tools, one studio.',                    seconds: 32 },
  { id: 'price-wash',     for: 'Car washes and detailing',         title: 'Know the price first.',                                          seconds: 32 },
  { id: 'price-detail',   for: 'Luxury detailing',                 title: 'Know the price first.',                                          seconds: 32 },
  { id: 'price-trades',   for: 'Plumbing, heating and electrical', title: 'Know the price.',                                                seconds: 32 },
  { id: 'lineup-rooms',   for: 'Remodelers and builders',          title: 'Running a business? Five tools, one studio.',                    seconds: 32 },
  { id: 'lineup-coast',   for: 'Real estate and custom homes',     title: 'Running a business? Five tools, one studio.',                    seconds: 32 },
  { id: 'price-yard',     for: 'Landscaping and lawn care',        title: "You build beautiful yards. Now, let's get you the whole street.", seconds: 47 },
  { id: 'price-fit',      for: 'Gyms and fitness studios',         title: "You change lives. Now, let's fill your classes.",                seconds: 48 },
  { id: 'day-flow',       for: 'Bakeries, cafes and restaurants',  title: 'What if your business kept working all day long?',               seconds: 35 },
  { id: 'price-bbq',      for: 'Barbecue and Southern food',       title: "Let's fill every table.",                                        seconds: 42 },
  { id: 'event-package',  for: 'Weddings and parties',             title: 'Planning an event?',                                             seconds: 29 },
  { id: 'event-citrus',   for: 'Event planners',                   title: 'Planning an event?',                                             seconds: 31 },
  { id: 'price-fashion',  for: 'Clothing brands',                  title: "You made the clothes. Now, let's get them seen.",                seconds: 42 },
  { id: 'price-staffing', for: 'Staffing agencies',                title: "You fill the jobs. Now, let's fill your pipeline.",              seconds: 49 },
  { id: 'lineup-arena',   for: 'Any kind of business',             title: 'Running a business? Five tools, one studio.',                    seconds: 32 },
];

export const adFilm = (ad: VideoAd) => `/video/ads/${ad.id}.mp4`;
export const adCover = (ad: VideoAd) => `/video/ads/${ad.id}.jpg`;
export const adLength = (ad: VideoAd) => `${Math.floor(ad.seconds / 60)}:${String(ad.seconds % 60).padStart(2, '0')}`;
