interface PhotoCredit {
  by: string;
  source: 'Unsplash' | 'Unsplash+';
  /** Unsplash photo id, as in https://unsplash.com/photos/<id>. */
  id: string;
}

/** Credit for every photo in public/photos/, keyed by file name without its size. */
export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  'container-terminal-night': { by: 'Timelab', source: 'Unsplash', id: 'sWOvgOOFk1g' },
  'container-ship-berth': { by: 'Getty Images', source: 'Unsplash+', id: '7j8Et4iBo38' },
  'aircraft-overhead': { by: 'David Lezcano', source: 'Unsplash', id: 'Tv4OBvBOkvc' },
  'truck-yard': { by: 'Marcin Jozwiak', source: 'Unsplash', id: 'kGoPcmpPT7c' },
  'issue2-belly-cargo-door': { by: 'Getty Images', source: 'Unsplash+', id: 'I7wQ4vglcwU' },
  'issue2-ocean-europe': { by: 'Felix Lemke', source: 'Unsplash', id: 'RAyRpMwEC68' },
  'issue2-air-korean': { by: 'Todd Jiang', source: 'Unsplash', id: 'LXRm3GUmpOE' },
  'issue2-busan-port': { by: 'Umair Dingmar', source: 'Unsplash', id: 'kY17XlxyYqI' },
};

export const photoCredit = (src?: string): PhotoCredit | undefined =>
  PHOTO_CREDITS[src?.match(/^\/photos\/([a-z0-9-]+)-1440\.webp$/)?.[1] ?? ''];
