/* Sake brewery project (slides 7, 8 and 9): one drawing, one moving camera, the same idea as the MIDORI timeline.
   The gold line is sound (my part), the blue line is the stirring arm. Solid = done, dashed = planned.
   Slide 7: the two problems. Slide 8: what the papers found, my three tests, then one recording with sound.
   Slide 9: the sensors on the tank, then both lines close into one loop.
   TO EDIT: every word on these slides is in TEXT, every number in DATA. */
(() => {
  'use strict';
  const TEXT = {
    fermentation: { name: 'Fermentation', lines: ['Brewers judge it by eye,', 'by smell and by ear'], stages: ['Early', 'Middle', 'Late'], focus: 'My focus: acoustic emissions' },
    arm: { name: 'Stirring arm', lines: ['It repeats a brewer’s strokes,', 'but cannot sense the mixing'] },
    credit: 'Mash photos: Ishizawa et al., Fukushima Hi-Tech Plaza. Supervisor and arm simulation: Tom Krueger.',
    papers: {
      title: 'Sound of fermentation', sub: 'Test tank of about 200 L', source: 'Redrawn from Kosugi et al., figure 3',
      found: [
        [['Loudest on days 7 to 9,', 'when fermentation peaks'], 'Kosugi et al., Nagano, 2018'],
        [['Emission count follows', 'the loss of sugar'], 'Kageyama and Kawarai, 2023'],
        [['A camera names the mash day,', 'right in 83% of photos'], 'Ishizawa et al., Fukushima Hi-Tech Plaza']
      ]
    },
    tests: [
      { name: 'Phone on a bucket', date: '15 and 16 December', result: 'Stirring shows at 20 to 27 Hz' },
      { name: 'One piezo disc', date: '17 and 18 December', result: 'Every tap shows up live' },
      { name: 'Two piezo discs', date: '22 December', result: 'Only zeros so far' }
    ],
    live: { title: 'One disc, live', sub: 'Recorded on 17 December, 48,000 samples a second' },
    tank: {
      title: 'On the tank', lines: ['No sensor touches', 'the mash'], state: ['Design to scale,', 'not built yet'],
      parts: [['Paddle sensor', 'on the dry end'], ['Hub', 'ESP32 and converter'], ['Wall sensors', 'piezo discs on magnets']]
    },
    loop: { title: ['One closed', 'loop'], lines: ['End goal: the sound of', 'the mash steers the arm'], over: 'Strokes', under: 'Acoustic emissions' }
  };
  const DATA = {
    /* Kosugi et al. 2018, figure 3: noise level in dB(A) by mash day, read from the lines of the PDF */
    days: [2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23],
    level: { '4 kHz': [16.4, 19.1, 16.8, 19.6, 22.4, 26.4, 19.1, 18.4, 20.3, 18.2, 19.9, 17.4, 17.2, 15.7, 16.3, 15.4], '5 kHz': [16.6, 20.1, 18.9, 22.4, 24.9, 26.6, 18.2, 17.1, 17.8, 17.1, 17.9, 16.5, 16.2, 15.4, 15.7, 15.3], '6.3 kHz': [15.8, 21.1, 20.5, 23.2, 25.5, 24.7, 15.7, 14.9, 15.6, 15.4, 15.3, 14.8, 15.3, 14.7, 14.5, 13.9], '8 kHz': [14.4, 18.3, 19.9, 21.7, 25.9, 22.7, 13.6, 13.2, 13.6, 13.4, 13.4, 13.2, 13.0, 12.9, 13.0, 12.8] },
    /* stage 1, phone on the bucket: mean spectrum of one 1.5 s beat, dB re 1 mg²/Hz, 25 stirring and 32 rest runs */
    freq: [1.2, 1.4, 1.6, 1.8, 1.9, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5, 3.7, 3.9, 4.1, 4.3, 4.5, 4.7, 4.9, 5.1, 5.3, 5.5, 5.7, 5.9, 6.0, 6.2, 6.5, 6.6, 6.8, 7.0, 7.2, 7.4, 7.6, 7.8, 8.0, 8.2, 8.4, 8.6, 8.8, 9.0, 9.2, 9.4, 9.6, 9.8, 10.0, 10.2, 10.3, 10.6, 10.7, 10.9, 11.1, 11.3, 11.5, 11.7, 11.9, 12.1, 12.3, 12.5, 12.7, 12.9, 13.1, 13.3, 13.5, 13.7, 13.9, 14.1, 14.3, 14.4, 14.7, 14.8, 15.0, 15.2, 15.4, 15.6, 15.8, 16.0, 16.2, 16.4, 16.6, 16.8, 17.0, 17.2, 17.4, 17.6, 17.8, 18.0, 18.2, 18.4, 18.6, 18.8, 18.9, 19.1, 19.3, 19.5, 19.7, 19.9, 20.1, 20.3, 20.5, 20.7, 20.9, 21.1, 21.3, 21.5, 21.7, 21.9, 22.1, 22.3, 22.5, 22.7, 22.9, 23.1, 23.2, 23.4, 23.6, 23.8, 24.0, 24.2, 24.4, 24.6, 24.8, 25.0, 25.2, 25.4, 25.6, 25.8, 26.0, 26.2, 26.4, 26.6, 26.8, 26.9, 27.1, 27.3, 27.5, 27.7, 27.9, 28.1, 28.3, 28.5, 28.7, 28.9, 29.1, 29.3, 29.5, 29.7, 29.9, 30.1, 30.3, 30.5, 30.7, 30.9, 31.1, 31.2, 31.4, 31.6, 31.8, 32.0, 32.2, 32.4, 32.6, 32.8, 33.0, 33.2, 33.4, 33.6, 33.8, 34.0, 34.2, 34.4, 34.6, 34.8, 35.0, 35.2, 35.4, 35.5, 35.7, 35.9, 36.1, 36.3, 36.5, 36.7, 36.9, 37.1, 37.3, 37.5, 37.7, 37.9, 38.1, 38.3, 38.5, 38.7, 38.9, 39.1, 39.3, 39.5, 39.6, 39.8, 40.0, 40.2, 40.4, 40.6, 40.8, 41.0, 41.2, 41.4, 41.6, 41.8, 42.0, 42.2, 42.4, 42.6, 42.8, 43.0, 43.2, 43.4, 43.5, 43.8, 44.0, 44.1, 44.3, 44.5, 44.7, 44.9, 45.1, 45.3, 45.5, 45.7, 45.9, 46.1, 46.3, 46.5, 46.7, 46.9, 47.1, 47.3, 47.5, 47.7, 47.9, 48.0, 48.2, 48.4, 48.6, 48.8, 49.0, 49.2, 49.4],
    stir: [-20.0, -19.6, -19.1, -18.8, -18.6, -18.8, -19.1, -19.6, -20.0, -20.2, -20.2, -20.2, -20.2, -20.2, -20.2, -20.3, -20.3, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.3, -20.2, -20.1, -20.0, -19.9, -19.8, -19.8, -19.9, -20.0, -20.1, -20.2, -20.3, -20.4, -20.5, -20.5, -20.5, -20.5, -20.4, -20.4, -20.4, -20.4, -20.5, -20.5, -20.5, -20.5, -20.4, -20.4, -20.4, -20.4, -20.5, -20.6, -20.6, -20.6, -20.6, -20.6, -20.6, -20.6, -20.5, -20.5, -20.6, -20.7, -20.7, -20.8, -20.8, -20.8, -20.8, -20.9, -20.9, -21.0, -21.0, -21.0, -20.9, -20.8, -20.7, -20.6, -20.5, -20.5, -20.4, -20.5, -20.5, -20.5, -20.4, -20.3, -20.1, -20.0, -19.8, -19.7, -19.5, -19.4, -18.9, -18.3, -17.4, -16.4, -15.4, -14.2, -13.0, -11.8, -10.8, -10.1, -9.8, -9.9, -10.3, -11.1, -12.0, -12.9, -13.7, -14.3, -14.7, -15.0, -15.2, -15.1, -14.8, -14.4, -13.8, -13.1, -12.3, -11.6, -11.2, -11.0, -11.1, -11.4, -12.0, -12.8, -13.7, -14.7, -15.7, -16.7, -17.7, -18.6, -19.5, -20.1, -20.5, -20.8, -21.0, -21.3, -21.5, -21.8, -22.0, -22.1, -22.1, -22.1, -22.1, -22.1, -22.3, -22.4, -22.6, -22.6, -22.7, -22.7, -22.8, -22.9, -22.9, -22.9, -22.9, -22.9, -23.0, -23.1, -23.1, -23.2, -23.3, -23.3, -23.4, -23.4, -23.5, -23.5, -23.5, -23.4, -23.4, -23.4, -23.4, -23.4, -23.3, -23.1, -23.0, -22.8, -22.6, -22.5, -22.4, -22.3, -22.3, -22.4, -22.5, -22.6, -22.8, -23.0, -23.2, -23.5, -23.7, -23.9, -24.1, -24.2, -24.3, -24.4, -24.5, -24.6, -24.8, -24.9, -25.1, -25.1, -25.2, -25.2, -25.1, -25.1, -25.1, -25.0, -25.1, -25.1, -25.1, -25.1, -25.2, -25.2, -25.3, -25.4, -25.4, -25.5, -25.6, -25.6, -25.6, -25.7, -25.7, -25.8, -25.9, -26.0, -26.1, -26.2, -26.3, -26.4, -26.5, -26.7, -26.9, -27.0, -27.0, -27.0, -26.9, -26.9, -26.9, -26.9, -27.0, -27.1, -27.2, -27.2, -27.1],
    rest: [-20.3, -20.3, -20.3, -20.3, -20.3, -20.3, -20.3, -20.3, -20.4, -20.4, -20.4, -20.4, -20.3, -20.2, -20.2, -20.1, -20.1, -20.1, -20.0, -20.0, -20.1, -20.2, -20.3, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.4, -20.3, -20.3, -20.2, -20.3, -20.3, -20.4, -20.4, -20.5, -20.5, -20.5, -20.5, -20.5, -20.5, -20.5, -20.5, -20.5, -20.6, -20.6, -20.7, -20.7, -20.6, -20.5, -20.4, -20.4, -20.5, -20.5, -20.6, -20.7, -20.7, -20.7, -20.7, -20.7, -20.8, -20.9, -20.9, -21.0, -21.0, -21.0, -21.0, -21.0, -21.0, -21.0, -21.0, -21.0, -21.1, -21.1, -21.1, -21.1, -21.0, -21.0, -20.9, -20.9, -20.9, -20.9, -21.0, -21.0, -21.1, -21.1, -21.1, -21.2, -21.3, -21.3, -21.3, -21.3, -21.2, -21.1, -21.0, -21.0, -21.1, -21.2, -21.3, -21.4, -21.4, -21.5, -21.4, -21.4, -21.4, -21.5, -21.6, -21.7, -21.8, -21.8, -21.8, -21.8, -21.8, -21.8, -21.9, -22.0, -22.1, -22.2, -22.2, -22.2, -22.1, -22.1, -22.0, -22.0, -22.1, -22.1, -22.2, -22.3, -22.3, -22.3, -22.3, -22.2, -22.2, -22.2, -22.2, -22.3, -22.4, -22.5, -22.6, -22.7, -22.8, -22.8, -22.9, -22.9, -22.9, -22.9, -23.0, -23.0, -23.0, -23.0, -23.1, -23.1, -23.2, -23.2, -23.3, -23.3, -23.2, -23.2, -23.2, -23.2, -23.2, -23.2, -23.2, -23.3, -23.4, -23.6, -23.7, -23.8, -23.8, -23.8, -23.7, -23.7, -23.7, -23.8, -23.9, -24.1, -24.1, -24.2, -24.2, -24.2, -24.2, -24.3, -24.4, -24.5, -24.6, -24.6, -24.7, -24.6, -24.6, -24.6, -24.7, -24.8, -24.9, -25.0, -25.0, -25.1, -25.1, -25.1, -25.1, -25.2, -25.3, -25.4, -25.6, -25.7, -25.8, -25.9, -25.9, -25.9, -25.9, -25.9, -25.9, -26.0, -26.1, -26.2, -26.3, -26.4, -26.4, -26.3, -26.3, -26.3, -26.4, -26.4, -26.5, -26.6, -26.6, -26.6, -26.7, -26.7, -26.7, -26.8, -26.9, -26.9, -27.0, -27.0, -27.1, -27.1, -27.1, -27.2, -27.1, -27.1, -27.0, -26.9, -26.8, -26.8, -26.8],
    /* run 1215c-r17, beats 16 to 19: 6 seconds of the 20 to 27 Hz vibration of the bucket wall, scaled to 1 */
    stroke: [-0.06, 0.18, 0.19, -0.16, -0.34, 0.08, 0.48, 0.07, -0.57, -0.28, 0.59, 0.52, -0.52, -0.74, 0.36, 0.91, -0.13, -1.0, -0.14, 0.97, 0.39, -0.85, -0.6, 0.64, 0.72, -0.38, -0.73, 0.12, 0.64, 0.1, -0.47, -0.25, 0.24, 0.31, -0.01, -0.27, -0.19, 0.17, 0.33, -0.03, -0.4, -0.12, 0.4, 0.26, -0.35, -0.35, 0.26, 0.39, -0.16, -0.38, 0.08, 0.33, -0.01, -0.26, -0.02, 0.18, 0.02, -0.11, 0.01, 0.05, -0.04, -0.01, 0.09, -0.01, -0.13, 0.01, 0.16, 0.0, -0.18, -0.02, 0.19, 0.04, -0.19, -0.05, 0.17, 0.06, -0.15, -0.05, 0.13, 0.04, -0.12, -0.03, 0.1, 0.01, -0.1, 0.01, 0.1, -0.02, -0.1, 0.03, 0.1, -0.03, -0.09, 0.02, 0.08, -0.02, -0.06, 0.03, 0.05, -0.03, -0.03, 0.04, 0.03, -0.05, -0.03, 0.05, 0.03, -0.05, -0.03, 0.03, 0.03, -0.01, -0.02, -0.02, -0.01, 0.03, 0.04, -0.03, -0.07, 0.01, 0.09, 0.01, -0.09, -0.05, 0.07, 0.08, -0.01, -0.08, -0.05, 0.05, 0.12, 0.02, -0.17, -0.12, 0.18, 0.24, -0.15, -0.36, 0.07, 0.46, 0.06, -0.52, -0.22, 0.52, 0.39, -0.47, -0.54, 0.36, 0.65, -0.21, -0.71, 0.04, 0.71, 0.13, -0.65, -0.27, 0.55, 0.38, -0.41, -0.43, 0.27, 0.43, -0.12, -0.38, 0.01, 0.3, 0.08, -0.19, -0.12, 0.07, 0.13, 0.04, -0.1, -0.13, 0.04, 0.19, 0.04, -0.22, -0.12, 0.22, 0.18, -0.2, -0.24, 0.16, 0.27, -0.12, -0.28, 0.07, 0.27, -0.04, -0.25, 0.02, 0.23, -0.0, -0.2, -0.01, 0.18, 0.01, -0.16, -0.02, 0.13, 0.02, -0.11, -0.02, 0.08, 0.02, -0.05, -0.01, 0.02, 0.0, 0.01, 0.01, -0.03, -0.02, 0.04, 0.03, -0.06, -0.03, 0.07, 0.03, -0.08, -0.03, 0.1, 0.03, -0.12, -0.04, 0.13, 0.06, -0.14, -0.08, 0.14, 0.11, -0.11, -0.13, 0.07, 0.13, -0.03, -0.12, -0.02, 0.1, 0.05, -0.06, -0.07, 0.02, 0.07, 0.02, -0.05, -0.03, 0.02, 0.03, 0.01, -0.01, -0.02, -0.02, 0.03, 0.05, -0.01, -0.08, -0.0, 0.09, 0.02, -0.09, -0.03, 0.08, 0.02, -0.08, -0.01, 0.08, -0.0, -0.09, 0.01, 0.1, 0.0, -0.1, -0.02, 0.09, 0.05, -0.06, -0.07, -0.0, 0.08, 0.07, -0.05, -0.13, 0.0, 0.17, 0.06, -0.16, -0.12, 0.11, 0.15, -0.02, -0.12, -0.08, 0.02, 0.16, 0.14, -0.18, -0.35, 0.13, 0.55, 0.01, -0.72, -0.22, 0.81, 0.47, -0.8, -0.71, 0.69, 0.9, -0.49, -1.0, 0.25, 0.99, -0.02, -0.88, -0.16, 0.69, 0.26, -0.47, -0.27, 0.26, 0.2, -0.09, -0.08, -0.02, -0.06, 0.05, 0.18, -0.03, -0.27, -0.03, 0.31, 0.1, -0.3, -0.15, 0.26, 0.18, -0.2, -0.19, 0.13, 0.17, -0.08, -0.13, 0.04, 0.08, -0.01, -0.03, -0.01, -0.01, 0.01, 0.05, -0.01, -0.09, 0.0, 0.12, 0.01, -0.15, -0.04, 0.16, 0.07, -0.16, -0.1, 0.14, 0.12, -0.11, -0.12, 0.07, 0.11, -0.04, -0.09, 0.01, 0.05, 0.01, -0.01, -0.01, -0.02, -0.0, 0.04, 0.01, -0.05, -0.03, 0.05, 0.03, -0.05, -0.03, 0.05, 0.03, -0.05, -0.02, 0.05, 0.02, -0.06, -0.03, 0.06, 0.05, -0.05, -0.07, 0.03, 0.08, 0.01, -0.09, -0.05, 0.08, 0.09, -0.06, -0.13, 0.03, 0.15, 0.0, -0.16, -0.04, 0.16, 0.07, -0.15, -0.09, 0.14, 0.11, -0.12, -0.13, 0.09, 0.14, -0.05, -0.15, -0.0, 0.13, 0.05, -0.1, -0.11, 0.04, 0.14, 0.04, -0.15, -0.14, 0.12, 0.23, -0.06, -0.3, -0.04, 0.32, 0.15, -0.3, -0.25, 0.23, 0.31, -0.12, -0.31, 0.02, 0.24, 0.06, -0.13, -0.08, -0.01, 0.04, 0.14, 0.06, -0.23, -0.21, 0.26, 0.37, -0.21, -0.5, 0.12, 0.58, 0.01, -0.58, -0.13, 0.52, 0.22, -0.41, -0.24, 0.27, 0.21, -0.15, -0.11, 0.07, -0.01, -0.04, 0.14, 0.06, -0.24, -0.11, 0.29, 0.18, -0.3, -0.23, 0.26, 0.25, -0.2, -0.23, 0.14, 0.18, -0.1, -0.12, 0.08, 0.05, -0.09, 0.01, 0.1, -0.04, -0.12, 0.05, 0.13, -0.04, -0.11, 0.03, 0.08, -0.02, -0.03, 0.03, -0.01, -0.06, 0.05, 0.09, -0.07, -0.12, 0.06, 0.15, -0.04, -0.16, 0.01, 0.14, 0.02, -0.12, -0.04, 0.08, 0.04, -0.04, -0.04, 0.01, 0.03, 0.01, -0.02, -0.02, 0.02, 0.02, -0.02, -0.01, 0.04, 0.01, -0.07, -0.01, 0.09, 0.03, -0.12, -0.05, 0.14, 0.07, -0.14, -0.1, 0.13, 0.11, -0.11, -0.12, 0.09, 0.12, -0.06, -0.1, 0.04, 0.07, -0.02, -0.04, 0.02, 0.01, -0.02, 0.02, 0.03, -0.04, -0.04, 0.06, 0.04, -0.08, -0.04, 0.09, 0.04, -0.12, -0.04, 0.16, 0.06, -0.2, -0.09, 0.25, 0.14, -0.29, -0.23, 0.31, 0.33, -0.29, -0.45, 0.22, 0.55, -0.1, -0.63, -0.06, 0.65, 0.24, -0.61, -0.42, 0.5, 0.57]
  };

  const NS = 'http://www.w3.org/2000/svg';
  const stageBox = document.getElementById('sk-stage'), world = document.getElementById('sk-world');
  if (!world) return;
  const svg = document.getElementById('sk-svg'), cv = document.getElementById('sk-lines'), ctx = cv.getContext('2d');
  const CREAM = '#F5F5F3', MUTED = '#C6D0E6', DEEP = '#0B1531', GOLD = '#F2CB74', BLUE = '#9DB8E8', STEEL = '#DDE3EE';
  const el = (tag, attrs = {}, parent = svg, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e); return e;
  };
  /* one or more lines of text, with a thin dark edge so that nothing behind it touches the letters */
  const label = (x, y, text, size, o = {}, parent = svg) => {
    const t = el('text', {
      x, y, 'font-size': size, 'font-weight': o.w || 600, fill: o.fill || CREAM, 'text-anchor': o.a || 'start', 'letter-spacing': o.ls || '-.01em',
      stroke: DEEP, 'stroke-opacity': .6, 'stroke-width': size > 60 ? 0 : size * .14, 'stroke-linejoin': 'round', 'paint-order': 'stroke'
    }, parent);
    [].concat(text).forEach((s, i) => el('tspan', { x, dy: i ? size * (o.lh || 1.24) : 0 }, t, s));
    return t;
  };

  /* ---------- places in the drawing ---------- */
  const CUP = { x: 1370, y: 350, r: 125 }, PANEL = 212 / 1920, LIVE = 1680 / 444, X = 3000, TANK = 5000, LOOP = 7000;
  const VIEW = {
    problems: { x: 960, y: 540, s: 1 },
    papers: { x: CUP.x, y: CUP.y, s: 1 / PANEL },
    tests: { x: X, y: 540, s: 1 },
    live: { x: X, y: 672, s: LIVE },
    tank: { x: TANK, y: 540, s: 1 },
    loop: { x: LOOP, y: 540, s: 1 }
  };
  let full = 1920;
  const W = makeWorld({ stageBox, world, room: 'brewery', views: VIEW, phases: 13, onLook: v => { draw(v); }, onSize: w => { full = w; } });
  const { clamp, tween, fade, fadeOut, camera } = W;
  const glide = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let seed = 20180701;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- the two lines, drawn on a canvas under the words ---------- */
  const lines = [];
  let flow = 0;
  function line(p, at, dur, pts, o) {
    const n = pts.length, L = new Float32Array(n);
    for (let i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const xs = pts.map(q => q[0]), l = Object.assign({ pts, L, n, k: 0, w: 4, a: 1, x0: Math.min(...xs), x1: Math.max(...xs) }, o);
    lines.push(l); tween(p, at, dur, k => { l.k = k; }, o.ease || glide); return l;
  }
  function trace(l) {
    const len = l.L[l.n - 1] * l.k; let i = 1;
    ctx.beginPath(); ctx.moveTo(l.pts[0][0], l.pts[0][1]);
    while (i < l.n - 1 && l.L[i] < len) { ctx.lineTo(l.pts[i][0], l.pts[i][1]); i++; }
    const f = clamp((len - l.L[i - 1]) / (l.L[i] - l.L[i - 1] || 1)), a = l.pts[i - 1], b = l.pts[i];
    ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
  }
  function draw(v) {
    if (cv.width !== full) { cv.width = full; cv.height = Math.round(full * 9 / 16); }
    const res = cv.width / 1920, box = 1000 / v.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(res * v.s, 0, 0, res * v.s, res * (960 - v.x * v.s), res * (540 - v.y * v.s));
    ctx.lineCap = ctx.lineJoin = 'round';
    lines.forEach(l => {
      if (l.k <= 0 || l.x1 < v.x - box || l.x0 > v.x + box) return;
      trace(l);
      ctx.setLineDash(l.dash || []); ctx.lineDashOffset = l.flow ? -flow : 0;
      ctx.globalAlpha = .4 * l.a; ctx.strokeStyle = DEEP; ctx.lineWidth = l.w + 9; if (!l.dash) ctx.stroke();
      ctx.globalAlpha = l.a; ctx.strokeStyle = l.color; ctx.lineWidth = l.w; ctx.stroke();
    });
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  const along = (x0, x1, step, f) => { const n = Math.ceil((x1 - x0) / step), a = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; a.push([x, f(x)]); } return a; };
  /* short bursts that ring down, the way acoustic emissions look on a screen (a drawing, not a measurement) */
  function bursts(x0, x1, every, amp) {
    const b = []; for (let x = x0 + every * .4; x < x1 - 20; x += every * (.55 + rnd() * .9)) b.push([x, amp * (.35 + .65 * rnd()), 16 + rnd() * 20]);
    return x => b.reduce((s, [q, a, d]) => x < q || x > q + d * 5 ? s : s + a * Math.min(1, (x - q) / 4) * Math.exp(-(x - q) / d) * Math.sin((x - q) * .62), 0) * smooth(x0, x0 + 30, x) * (1 - smooth(x1 - 30, x1, x));
  }
  const strokes = (amp, period) => x => amp * Math.sin(x / period * 6.283);

  const gBack = el('g'), gNodes = el('g'), defs = el('defs');
  let clips = 0;
  /* a node: a sake cup seen from above, with the blue ring of a tasting cup */
  function cup(cx, cy, r, fill, p, at, o = {}) {
    const g = el('g', {}, gNodes), id = 'sk-cup' + clips++, q = Object.assign({ ring: 9 }, o);
    el('circle', { cx, cy, r }, el('clipPath', { id }, defs));
    el('circle', { cx, cy, r, fill: '#1A2A57' }, g);
    const inside = el('g', { 'clip-path': `url(#${id})` }, g);
    if (typeof fill === 'string') el('image', { href: fill, x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, preserveAspectRatio: 'xMidYMid slice' }, inside); else fill(inside);
    const blue = el('circle', { cx, cy, r: r - 13, fill: 'none', stroke: BLUE, 'stroke-width': 3 }, g);
    el('circle', { cx, cy, r: r + q.ring / 2 - 1, fill: 'none', stroke: CREAM, 'stroke-width': q.ring }, g);
    g.style.transformBox = 'view-box'; g.style.transformOrigin = `${cx + 100}px ${cy + 200}px`;
    tween(p, at, 620, k => { g.style.opacity = clamp(k * 1.6); g.style.transform = `scale(${.7 + .3 * k})`; }, back);
    return { g, inside, blue };
  }
  const image = (href, x, y, w, h, parent) => el('image', { href, x, y, width: w, height: h }, parent);

  /* ---------- the tank with a robot arm that stirs; drawn twice, small on slide 7 and large on slide 9 ---------- */
  const arms = [];
  function armDrawing(x, y, s, from, to, wall) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, gNodes);
    image('media/sake_tank_open.webp', 0, 0, 405, 487.5, g);
    const kai = el('g', {}, g), shaft = el('path', { stroke: '#D8BC94', 'stroke-width': 13, 'stroke-linecap': 'round' }, kai);
    image(`media/sake_tank_${wall}.webp`, 0, 0, 405, 487.5, g);
    const S = [780, 210], L1 = 385, L2 = 385;
    el('path', { d: `M${S[0] - 78} 484 H${S[0] + 78} L${S[0] + 40} ${S[1]} H${S[0] - 40} Z`, fill: '#8E9CB8' }, g);
    el('path', { d: `M${S[0] - 96} 478 H${S[0] + 96}`, stroke: STEEL, 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
    const limb = w => [el('path', { stroke: '#0B1531', 'stroke-width': w + 8, 'stroke-linecap': 'round' }, g), el('path', { stroke: STEEL, 'stroke-width': w, 'stroke-linecap': 'round' }, g), el('path', { stroke: '#B9C5DB', 'stroke-width': w * .34, 'stroke-linecap': 'round' }, g)];
    const upper = limb(50), fore = limb(38);
    const joint = r => { const j = el('g', {}, g); el('circle', { r, fill: CREAM }, j); el('circle', { r: r * .68, fill: 'none', stroke: '#4F6FB5', 'stroke-width': r * .2 }, j); el('circle', { r: r * .26, fill: '#4F6FB5' }, j); return j; };
    const j1 = joint(40), j2 = joint(33), j3 = joint(23);
    const d = (e, a, b) => e.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
    const move = q => {
      const G = [318 + 40 * Math.sin(q), -205 + 30 * Math.cos(q)], T = [196 - 62 * Math.sin(q), 150 + 22 * Math.cos(q)];
      const dx = G[0] - S[0], dy = G[1] - S[1], D = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.acos(Math.min(1, (D * D + L1 * L1 - L2 * L2) / (2 * D * L1)));
      const E = [S[0] + L1 * Math.cos(a), S[1] + L1 * Math.sin(a)], u = [(G[0] - T[0]) / Math.hypot(G[0] - T[0], G[1] - T[1]), (G[1] - T[1]) / Math.hypot(G[0] - T[0], G[1] - T[1])];
      d(shaft, [G[0] + u[0] * 58, G[1] + u[1] * 58], T); upper.forEach(e => d(e, S, E)); fore.forEach(e => d(e, E, G));
      [[j1, S], [j2, E], [j3, G]].forEach(([j, c]) => j.setAttribute('transform', `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)})`));
    };
    move(0); arms.push({ move, from, to }); return g;
  }
  /* the arm keeps stirring and the loop keeps running while they can be seen */
  let raf = 0, last = 0, turn = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function idle(now) {
    const dt = Math.min(60, now - (last || now)); last = now; const p = W.phase();
    if (p === 3 || p === 4 || p === 12) {
      turn += dt / 3200 * 6.283; flow = (flow + dt * .055) % 3000;
      arms.forEach(a => { if (p >= a.from && p <= a.to) a.move(turn); });
      if (p === 12) draw(W.cam());
    }
    raf = requestAnimationFrame(idle);
  }
  const start = () => { if (!still && !raf) { last = 0; raf = requestAnimationFrame(idle); } }, halt = () => { cancelAnimationFrame(raf); raf = 0; };

  /* ================= slide 7: two problems ================= */
  /* phase 1 (during the zoom through the title): both lines run in */
  const sound = bursts(-80, 2040, 92, 40);
  line(1, 1500, 1900, along(-80, 2040, 2, x => 350 + sound(x)), { color: GOLD });
  line(1, 1800, 1900, along(-80, 2040, 6, x => 880 + strokes(20, 150)(x)), { color: BLUE });
  fade(1, 1900, label(120, 176, TEXT.fermentation.name, 76, { w: 800, ls: '-.03em' }), 500);
  fade(1, 2200, label(120, 706, TEXT.arm.name, 76, { w: 800, ls: '-.03em' }), 500);
  /* phase 2: fermentation */
  fade(2, 0, label(120, 232, TEXT.fermentation.lines, 36, { w: 500, fill: MUTED }), 500);
  const mash = ['early', 'mid', 'late'].map((n, i) => {
    const x = CUP.x + (i - 1) * 300, c = cup(x, CUP.y, CUP.r, `media/sake_mash_${n}.jpg`, 2, 250 + i * 180);
    fade(2, 500 + i * 180, label(x, CUP.y + CUP.r + 50, TEXT.fermentation.stages[i], 30, { a: 'middle', fill: MUTED })); return c;
  });
  const credit = label(120, 1034, TEXT.credit, 22, { w: 400, fill: MUTED, ls: '0' }); fade(2, 600, credit);
  /* phase 3: the arm */
  fade(3, 0, label(120, 762, TEXT.arm.lines, 36, { w: 500, fill: MUTED, lh: 1.24 }), 500);
  const small = armDrawing(1240, 744, .55, 3, 4, 'plain'); tween(3, 150, 700, k => { small.style.opacity = k; });
  /* phase 4: my part */
  fade(4, 0, label(120, 460, TEXT.fermentation.focus, 42, { w: 700, fill: GOLD }), 500);

  /* ================= slide 8: papers, then tests ================= */
  /* phase 5: into the middle cup, where the chart is */
  camera(5, 'papers', 2100);
  const mid = mash[1], cover = el('circle', { cx: CUP.x, cy: CUP.y, r: CUP.r, fill: '#14214A' }, mid.inside);
  tween(5, 500, 900, k => { cover.style.opacity = .9 * k; }); fadeOut(5, 700, mid.blue, 500);
  const pg = el('g', { transform: `translate(${CUP.x - 960 * PANEL} ${CUP.y - 540 * PANEL}) scale(${PANEL})` }, gNodes);
  const say = (...a) => { const e = label(a[0], a[1], a[2], a[3], a[4], a[5] || pg); e.setAttribute('stroke', 'none'); return e; };
  fade(5, 1100, say(120, 172, TEXT.papers.title, 88, { w: 800, ls: '-.03em' }));
  fade(5, 1200, say(120, 228, TEXT.papers.sub, 34, { w: 500, fill: MUTED }));
  const C = { x: 220, y: 330, w: 880, h: 500 }, CX = d => C.x + (d - 2) / 21 * C.w, CY = v => C.y + C.h * (30 - v) / 20;
  const chart = el('g', {}, pg); fade(5, 1300, chart, 500);
  const band = el('rect', { x: CX(6.6), y: C.y, width: CX(9.4) - CX(6.6), height: C.h, fill: GOLD, 'fill-opacity': .2 }, chart);
  [10, 15, 20, 25, 30].forEach(v => { el('path', { d: `M${C.x} ${CY(v)} h${C.w}`, stroke: '#C9D6F2', 'stroke-opacity': v === 10 ? .8 : .26, 'stroke-width': 2 }, chart); say(C.x - 22, CY(v) + 10, v + '', 30, { a: 'end', w: 500, fill: MUTED }, chart); });
  say(120, C.y - 30, 'dB(A)', 30, { w: 500, fill: MUTED }, chart);
  [2, 5, 8, 11, 14, 17, 20, 23].forEach(d => say(CX(d), C.y + C.h + 46, d + '', 30, { a: 'middle', w: 500, fill: MUTED }, chart));
  say(C.x + C.w / 2, C.y + C.h + 96, 'Mash day', 30, { a: 'middle', w: 600 }, chart);
  say(120, 1010, TEXT.papers.source, 24, { w: 400, fill: MUTED, ls: '0' }, chart);
  const SHADE = ['#FFF3D6', '#F2CB74', '#DB9F45', '#B97B33'];
  Object.entries(DATA.level).forEach(([hz, v], i) => {
    const pts = DATA.days.map((d, j) => [CX(d), CY(v[j])]), len = pts.reduce((s, q, j) => j ? s + Math.hypot(q[0] - pts[j - 1][0], q[1] - pts[j - 1][1]) : 0, 0);
    const path = el('path', { d: 'M' + pts.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: SHADE[i], 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-dasharray': `${len} ${len}` }, chart);
    tween(5, 1700 + i * 130, 1300, k => { path.setAttribute('stroke-dashoffset', len * (1 - k)); });
    const dots = el('g', { fill: SHADE[i] }, chart); pts.forEach(q => el('circle', { cx: q[0], cy: q[1], r: 8 }, dots)); fade(5, 2500 + i * 130, dots, 400);
    const lx = 420 + i * 180; el('path', { d: `M${lx} ${C.y - 40} h44`, stroke: SHADE[i], 'stroke-width': 7, 'stroke-linecap': 'round' }, chart); say(lx + 58, C.y - 30, hz, 30, { w: 600 }, chart);
  });
  /* phase 6: what the papers found */
  tween(6, 0, 500, k => { band.style.opacity = k; });
  TEXT.papers.found.forEach(([head, who], i) => {
    const g = el('g', {}, pg), y = 372 + i * 206;
    el('circle', { cx: 1216, cy: y - 14, r: 12, fill: i === 0 ? GOLD : 'none', stroke: GOLD, 'stroke-width': 4 }, g);
    say(1254, y, head, 42, { w: 700, lh: 1.18 }, g); say(1254, y + 98, who, 28, { w: 500, fill: MUTED }, g);
    fade(6, 200 + i * 350, g, 500);
  });

  /* phase 7: out of the cup and along the line to my tests */
  camera(7, 'tests', 2300);
  fadeOut(7, 0, pg, 400);
  const TX = [X - 580, X, X + 580], TY = 270, TR = 160;
  const down = x => 350 - 80 * smooth(2040, TX[0] - TR, x), calm = bursts(2040, TX[0] - TR, 80, 34), taps = bursts(TX[1] + TR, TX[2] - TR, 62, 78);
  line(7, 1300, 500, along(2040, TX[0] - TR, 2, x => down(x) + calm(x)), { color: GOLD });
  const n = DATA.stroke.length;   /* measured: the vibration of the bucket wall during four strokes */
  line(7, 1800, 600, DATA.stroke.map((v, i) => [TX[0] + TR + (TX[1] - TX[0] - 2 * TR) * i / (n - 1), TY - 74 * v * smooth(0, 30, i) * (1 - smooth(n - 30, n, i))]), { color: GOLD, w: 3 });
  line(7, 2400, 600, along(TX[1] + TR, TX[2] - TR, 2, x => TY + taps(x)), { color: GOLD, w: 3.4 });
  line(7, 3000, 500, [[TX[2] + TR, TY], [4010, TY]], { color: GOLD });
  line(7, 1300, 2100, along(2040, 4010, 6, x => 880 + 90 * smooth(2040, 2500, x) + strokes(20 - 11 * smooth(2040, 2400, x), 150)(x)), { color: BLUE, a: .75 });
  const bucket = g => {   /* no photo of this test exists, so it is drawn */
    const [x, y] = [TX[0], TY]; el('rect', { x: x - TR, y: y - TR, width: 2 * TR, height: 2 * TR, fill: '#22356B' }, g);
    el('path', { d: `M${x - 92} ${y - 44} L${x - 70} ${y + 98} Q${x} ${y + 122} ${x + 70} ${y + 98} L${x + 92} ${y - 44}`, fill: '#C9D3E6' }, g);
    el('ellipse', { cx: x, cy: y - 44, rx: 92, ry: 24, fill: '#7F9BD0', stroke: CREAM, 'stroke-width': 7 }, g);
    el('path', { d: `M${x + 52} ${y - 140} L${x - 8} ${y - 36}`, stroke: '#D8BC94', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
    el('rect', { x: x - 26, y: y - 8, width: 52, height: 92, rx: 9, fill: DEEP, stroke: CREAM, 'stroke-width': 4 }, g);
    el('path', { d: `M${x - 17} ${y + 38} h7 l5 -17 l7 32 l7 -24 l4 9 h8`, fill: 'none', stroke: GOLD, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  };
  const tests = [];
  [bucket, 'media/sake_one_disc.jpg', 'media/sake_two_discs.jpg'].forEach((f, i) => {
    cup(TX[i], TY, TR, f, 7, 1500 + i * 600);
    fade(7, 1700 + i * 600, label(TX[i], 514, TEXT.tests[i].name, 44, { a: 'middle', w: 800, ls: '-.02em' }));
    fade(7, 1750 + i * 600, tests[tests.push(label(TX[i], 556, TEXT.tests[i].date, 28, { a: 'middle', w: 500, fill: MUTED })) - 1]);
    fade(8, i * 350 + 250, label(TX[i], 846, TEXT.tests[i].result, 36, { a: 'middle', w: 700, fill: i === 2 ? CREAM : GOLD }));
  });
  /* phase 8: the results, each in its own small window */
  const win = i => { const g = el('g', {}, gNodes); el('rect', { x: TX[i] - 230, y: 592, width: 460, height: 190, fill: DEEP, 'fill-opacity': .72 }, g); fade(8, i * 350, g, 500); return g; };
  {
    const g = win(0), x0 = TX[0] - 214, w = 428, FX = f => x0 + w * f / 50, FY = d => 740 - (d + 28) / 17 * 126;
    el('rect', { x: FX(20), y: 600, width: FX(27) - FX(20), height: 146, fill: GOLD, 'fill-opacity': .22 }, g);
    const path = (v, c) => el('path', { d: 'M' + DATA.freq.map((f, i) => `${FX(f).toFixed(1)} ${FY(v[i]).toFixed(1)}`).join('L'), fill: 'none', stroke: c, 'stroke-width': 3.6, 'stroke-linejoin': 'round' }, g);
    path(DATA.rest, BLUE); path(DATA.stir, GOLD); el('path', { d: `M${x0} 746 h${w}`, stroke: '#C9D6F2', 'stroke-opacity': .6, 'stroke-width': 2 }, g);
    say(FX(28.6), 640, 'Stirring', 26, { w: 700, fill: GOLD }, g); say(FX(2), 668, 'Rest', 26, { w: 700, fill: BLUE }, g);
    [[0, '0', 'start'], [25, '25', 'middle'], [50, '50 Hz', 'end']].forEach(([f, t, a]) => say(FX(f), 773, t, 24, { a, w: 500, fill: MUTED }, g));
  }
  { const g = win(1); image('media/piezo_disc.jpg', TX[1] - 222, 598, 444, 149.85, g); tests.push(say(TX[1] - 214, 772, 'Sound from 0 to 8 kHz', 24, { w: 500, fill: MUTED }, g), say(TX[1] + 214, 772, 'time', 24, { a: 'end', w: 500, fill: MUTED }, g)); }
  { const g = win(2); [664, 734].forEach((y, i) => { say(TX[2] - 208, y - 14, 'Disc ' + (i + 1), 24, { w: 500, fill: MUTED }, g); el('path', { d: `M${TX[2] - 208} ${y} h416`, stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }); }
  /* phase 9: into the middle window, the recording of 17 December plays with its sound */
  camera(9, 'live', 1700);
  {
    const film = document.getElementById('sk-live'), small = (x, y, t, size, o) => label(x, y, t, size / LIVE, o);
    tests.forEach(e => fadeOut(9, 0, e, 400));
    tween(9, 500, 400, k => { film.style.opacity = k; }); W.clip(9, film, 1700);
    fade(9, 1100, small(TX[1] - 222, 566, TEXT.live.title, 88, { w: 800, ls: '-.03em' }));
    [['0 to 8 kHz', -222, 'start'], ['time', 222, 'end']].forEach(([t, x, a]) => fade(9, 1500, small(TX[1] + x, 760, t, 30, { a, w: 500, fill: MUTED })));
    fade(9, 1300, small(TX[1] - 222, 583, TEXT.live.sub, 34, { w: 500, fill: MUTED }));
  }

  /* ================= slide 9: the tank, then the loop ================= */
  /* phase 10: the whole kit on the tank, dashed because it is planned */
  camera(10, 'tank', 2300);
  const tx = TANK - 400, DASH = [2, 13];
  line(10, 900, 1000, along(4010, tx + 60, 6, x => TY + 425 * smooth(4040, 4420, x)), { color: GOLD, dash: DASH, w: 5 });
  line(10, 900, 1600, along(4010, 5990, 6, x => 970 + strokes(9, 150)(x)), { color: BLUE, a: .75 });
  const tank = image('media/sake_tank.webp', tx, 92, 540, 900, gNodes); fade(10, 900, tank, 700);
  line(10, 1900, 900, along(tx + 480, 5990, 6, () => 695), { color: GOLD, dash: DASH, w: 5 });
  fade(10, 1300, label(TANK - 840, 196, TEXT.tank.title, 88, { w: 800, ls: '-.03em' }));
  fade(10, 1500, label(TANK - 840, 268, TEXT.tank.lines, 40, { w: 500 }));
  fade(10, 1700, label(TANK - 840, 846, TEXT.tank.state, 32, { w: 500, fill: MUTED }));
  /* phase 11: the parts, each next to its place on the tank */
  const PX = TANK + 350, spots = [[[133, 44]], [[404, 382]], [[384, 528], [375, 657], [366, 773]]], PY = [226, 520, 866];
  const gLead = el('g', { fill: 'none', stroke: CREAM, 'stroke-width': 2.5 }, gNodes);
  ['sake_pod', 'sake_hub', 'sake_puck'].forEach((f, i) => {
    spots[i].forEach(([a, b]) => {
      const x = tx + a, y = 92 + b, r = i === 1 ? 0 : 13, g = el('g', {}, gLead), L = Math.hypot(PX - 118 - x, PY[i] - y);
      const p = el('path', { d: `M${x + r} ${y} L${PX - 112} ${PY[i]}`, stroke: CREAM, 'stroke-dasharray': `${L} ${L}` }, g); if (r) el('circle', { cx: x, cy: y, r, stroke: GOLD, 'stroke-width': 4 }, g);
      tween(11, i * 300, 500, k => { g.style.opacity = clamp(k * 4); p.setAttribute('stroke-dashoffset', L * (1 - k)); });
    });
    cup(PX, PY[i], 112, `media/${f}.jpg`, 11, 200 + i * 300);
    fade(11, 400 + i * 300, label(PX + 146, PY[i] - 4, TEXT.tank.parts[i][0], 40, { w: 700 }));
    fade(11, 450 + i * 300, label(PX + 146, PY[i] + 38, TEXT.tank.parts[i][1], 30, { w: 500, fill: MUTED }));
  });
  /* phase 12: both lines close into one loop */
  camera(12, 'loop', 2400);
  const E = { x: LOOP + 370, y: 560, a: 520, b: 410 }, arc = (a0, a1) => { const p = []; for (let i = 0; i <= 160; i++) { const t = (a0 + (a1 - a0) * i / 160) * Math.PI / 180; p.push([E.x + E.a * Math.cos(t), E.y - E.b * Math.sin(t)]); } return p; };
  const RUN = [16, 16], join = arc(180, 220).pop();
  line(12, 900, 900, along(5990, join[0], 6, x => 695 + (join[1] - 695) * smooth(6200, join[0] + 60, x)), { color: GOLD, dash: DASH, w: 5 });
  line(12, 900, 1300, along(5990, LOOP + 640, 6, x => 970 + 14 * smooth(6100, 6700, x) + strokes(9 * (1 - smooth(6100, 6800, x)), 150)(x)), { color: BLUE, a: .75 });
  line(12, 1700, 900, arc(180, 360), { color: GOLD, dash: RUN, w: 7, flow: true, ease: t => t });
  line(12, 2600, 900, arc(0, 180), { color: BLUE, dash: RUN, w: 7, flow: true, ease: t => t });
  /* the line goes on to the last slide */
  line(12, 3400, 600, [[E.x + E.a, E.y], [E.x + E.a + 24, 548], [LOOP + 960, 540]], { color: '#FFF4DC' });
  /* arrowheads: sound goes from the tank to the arm, strokes go back */
  [[270, 1, GOLD, 2500], [90, -1, BLUE, 3400]].forEach(([deg, dir, color, t]) => {
    const y = E.y - E.b * Math.sin(deg * Math.PI / 180);
    fade(12, t, el('path', { d: `M${E.x - 13 * dir} ${y - 22} L${E.x + 13 * dir} ${y} L${E.x - 13 * dir} ${y + 22}`, fill: 'none', stroke: color, 'stroke-width': 8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gNodes), 300);
  });
  const big = armDrawing(LOOP - 140, 496, .98, 12, 12, 'front'); tween(12, 1200, 800, k => { big.style.opacity = k; });
  const L = LOOP - 840;
  fade(12, 1500, label(L, 240, TEXT.loop.title, 88, { w: 800, ls: '-.03em', lh: 1.04 }));
  fade(12, 1800, label(L, 420, TEXT.loop.lines, 40, { w: 500 }));
  fade(12, 2300, label(E.x, E.y + E.b + 62, TEXT.loop.under, 36, { w: 700, a: 'middle', fill: GOLD }));
  fade(12, 3100, label(E.x, E.y - E.b - 42, TEXT.loop.over, 36, { w: 700, a: 'middle', fill: BLUE }));

  /* ---------- the slides ---------- */
  const wrap = (id, base, first) => {
    const h = W.host(base, first), old = Deck.hooks[id] || {};   /* slide 7 also has the zoom through its title */
    Deck.hooks[id] = {
      enter(...a) { old.enter?.(...a); h.enter(...a); start(); },
      step(...a) { old.step?.(...a); h.step(...a); },
      leave(...a) { old.leave?.(...a); h.leave(...a); halt(); }
    };
  };
  wrap('s7', 0); wrap('s8', 5); wrap('s9', 10);
  W.size(); W.set(0, false);
  window.Sake = { set: W.set, TEXT, DATA };
})();
