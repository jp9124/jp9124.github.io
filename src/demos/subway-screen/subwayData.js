// Complete 120-station network, ads, weather presets, and train simulation
// ported from jp9124/subway-screen-plus (data/subway.csv, FleetTelemetryService,
// AnnouncementComposer, EtaEstimator, SlideShow).

export const LINES = {
  R: { code: 'R', name: 'Red', upper: 'RED', color: '#D7263D' },
  B: { code: 'B', name: 'Blue', upper: 'BLUE', color: '#1F6FD1' },
  G: { code: 'G', name: 'Green', upper: 'GREEN', color: '#2E9E44' },
};

// [code, name, x, y, transfers[]]
const RAW_STATIONS = [
  ['R01', 'Maplewood Station', 8.76, 14.79],
  ['R02', 'Lakeview Heights Station', 35.31, 38.39],
  ['R03', 'Green Hills Station', 64.07, 56.38],
  ['R04', 'Brightwater Station', 99.58, 57.25],
  ['R05', 'Southland Plaza Station', 134.08, 62.26],
  ['R06', 'Suncrest Station', 166.27, 74.86],
  ['R07', 'Riverstone Station', 200.52, 65.45],
  ['R08', 'Rosewood Station', 234.77, 56.04],
  ['R09', 'Springhill Station', 265.07, 70.87],
  ['R10', 'Forestview Station', 294.56, 90.68],
  ['R11', 'Oakdale Station', 309.43, 122.12],
  ['R12', 'Brookside Station', 328.43, 149.16],
  ['R13', 'Highland Park Station', 361.27, 162.68],
  ['R14', 'Cedar Point Station', 394.12, 176.21],
  ['R15', 'Northgate Station', 428.66, 180.87],
  ['R16', 'Central Square Station', 464.18, 180.45],
  ['R17', 'Parkside Station', 497.17, 190.1],
  ['R18', 'Woodland Station', 528.27, 207.26],
  ['R19', 'Summerfield Station', 545.23, 238.25],
  ['R20', 'City Hall Station', 575.22, 252.94],
  ['R21', 'Hillcrest Station', 609.47, 262.35],
  ['R22', 'Mill Creek Station', 627.59, 284.05, ['B25']],
  ['R23', 'Riverside Station', 627.59, 319.57, ['B24']],
  ['R24', 'Willow Grove Station', 627.59, 355.09, ['B23', 'G18']],
  ['R25', 'Pine Grove Station', 628.1, 390.61, ['B22']],
  ['R26', 'West End Station', 637.49, 421.03],
  ['R27', 'Bayfront Station', 668.27, 438.32],
  ['R28', 'Sunnybrook Station', 703.51, 442.73],
  ['R29', 'Fairmont Station', 738.76, 447.13],
  ['R30', 'Oceanfront Station', 769.87, 459.2],
  ['R31', 'The Meadows Station', 792.95, 486.21],
  ['R32', 'Fairview Station', 821.91, 504.89],
  ['R33', 'West Hills Station', 855.06, 517.64],
  ['R34', 'Oakwood Station', 890.32, 519.59],
  ['R35', 'Southbank Station', 925.83, 519.17],
  ['R36', 'Midtown Station', 961.33, 518.05],
  ['R37', 'Maple Leaf Station', 996.35, 520.48],
  ['R38', 'Lakewood Station', 1030.24, 531.13],
  ['R39', 'City Center Station', 1055.5, 552.38],
  ['R40', 'Forest Hill Station', 1072.84, 583.38],
  ['R41', 'Skyview Station', 1099.57, 606.32],
  ['R42', 'Cedar Hill Station', 1128.07, 627.49],
  ['R43', 'Hilltop Station', 1157.51, 647.36],
  ['B01', 'Northside Station', 7.9, 669.82],
  ['B02', 'Bayview Station', 35.81, 648.23],
  ['B03', 'Greenfield Station', 58.7, 622.72],
  ['B04', 'University Station', 72.79, 590.37],
  ['B05', 'Stonebridge Station', 101.97, 581.39],
  ['B06', 'Cherrywood Station', 137.26, 581.87],
  ['B07', 'Broadview Station', 172.55, 581.91],
  ['B08', 'Riverfront Station', 207.85, 581.91],
  ['B09', 'Parkview Station', 226.15, 557.66],
  ['B10', 'Central Park Station', 250.24, 535.94],
  ['B11', 'Redwood Station', 282.98, 523.3],
  ['B12', 'Brookhaven Station', 318.27, 523.3],
  ['B13', 'Elmwood Station', 352.7, 520.42],
  ['B14', 'Southside Station', 382.14, 500.96],
  ['B15', 'Midland Station', 414.04, 489.5],
  ['B16', 'Fairway Station', 449.33, 489.05],
  ['B17', 'Oceanview Station', 482.0, 479.41],
  ['B18', 'Ashwood Station', 512.65, 462.09],
  ['B19', 'Westwood Station', 545.87, 450.2],
  ['B20', 'Southgate Station', 579.02, 438.13],
  ['B21', 'Lakeside Station', 610.59, 422.34],
  ['B22', 'Pine Grove Station', 621.85, 394.37, ['R25']],
  ['B23', 'Willow Grove Station', 620.93, 359.09, ['R24', 'G18']],
  ['B24', 'Riverside Station', 620.7, 323.8, ['R23']],
  ['B25', 'Mill Creek Station', 620.7, 288.51, ['R22']],
  ['B26', 'City Square Station', 631.89, 257.85],
  ['B27', 'Forest Glen Station', 656.84, 232.9],
  ['B28', 'Skyline Station', 690.27, 226.72],
  ['B29', 'Cedar Grove Station', 725.49, 224.52],
  ['B30', 'Hillcrest Heights Station', 748.83, 199.96],
  ['B31', 'Northfield Station', 770.34, 171.98],
  ['B32', 'Bayshore Station', 801.06, 155.61],
  ['B33', 'Greenway Station', 834.56, 146.36],
  ['B34', 'University Heights Station', 869.75, 143.74],
  ['B35', 'Stonegate Station', 904.96, 141.58],
  ['B36', 'Cherry Hill Station', 940.25, 142.21],
  ['B37', 'Broadmoor Station', 975.53, 142.84],
  ['B38', 'Riverdale Station', 1006.46, 132.91],
  ['B39', 'Parkland Station', 1022.51, 104.42],
  ['B40', 'Central Heights Station', 1024.0, 70.89],
  ['B41', 'Redwood Heights Station', 1052.37, 49.9],
  ['B42', 'Brookfield Station', 1084.56, 37.75],
  ['B43', 'Elmwood Park Station', 1119.21, 31.17],
  ['B44', 'South Park Station', 1153.08, 21.26],
  ['G01', 'Midway Station', 15.65, 238.88],
  ['G02', 'Fairmont Heights Station', 51.47, 240.63],
  ['G03', 'Oceanfront Heights Station', 87.28, 242.5],
  ['G04', 'Ashland Station', 122.53, 249.05],
  ['G05', 'Westmont Station', 157.45, 256.97],
  ['G06', 'Southview Station', 191.62, 267.84],
  ['G07', 'Lakefront Station', 225.72, 278.94],
  ['G08', 'City Heights Station', 259.78, 290.17],
  ['G09', 'Forest Manor Station', 294.02, 300.81],
  ['G10', 'Skyline Heights Station', 328.59, 310.35],
  ['G11', 'Cedar Heights Station', 363.22, 319.65],
  ['G12', 'Hillside Station', 398.13, 327.86],
  ['G13', 'North Hills Station', 433.1, 335.67],
  ['G14', 'Bayview Heights Station', 468.82, 338.92],
  ['G15', 'Green Hills Heights Station', 504.53, 342.17],
  ['G16', 'University Park Station', 540.39, 342.78],
  ['G17', 'Stoneview Station', 576.23, 343.56],
  ['G18', 'Willow Grove Station', 612.04, 345.52, ['R24', 'B23']],
  ['G19', 'Cherrywood Heights Station', 647.9, 345.75],
  ['G20', 'Riverfront Heights Station', 683.76, 345.75],
  ['G21', 'Parkview Heights Station', 719.62, 346.07],
  ['G22', 'Central Park Heights Station', 755.48, 346.44],
  ['G23', 'Redwood Park Station', 791.31, 345.48],
  ['G24', 'Brookhaven Heights Station', 827.1, 343.22],
  ['G25', 'Elmwood Heights Station', 862.89, 340.96],
  ['G26', 'Southside Heights Station', 898.66, 338.51],
  ['G27', 'Midland Heights Station', 934.44, 336.02],
  ['G28', 'Fairway Heights Station', 970.21, 333.49],
  ['G29', 'Oceanview Heights Station', 1005.93, 330.27],
  ['G30', 'Ashwood Heights Station', 1041.65, 327.04],
  ['G31', 'Westwood Heights Station', 1077.36, 323.82],
  ['G32', 'Southgate Heights Station', 1112.78, 318.46],
  ['G33', 'Broadview Heights Station', 1147.98, 311.61],
];

export const STATIONS = RAW_STATIONS.map(([code, name, x, y, transfers = []]) => ({
  code,
  line: code[0],
  name,
  shortName: name.replace(/ Station$/, ''),
  x,
  y,
  transfers,
  transferLines: transfers.map((t) => t[0]),
}));

export const STATIONS_BY_LINE = {
  R: STATIONS.filter((s) => s.line === 'R'),
  B: STATIONS.filter((s) => s.line === 'B'),
  G: STATIONS.filter((s) => s.line === 'G'),
};

export const STATION_BY_CODE = Object.fromEntries(
  STATIONS.map((s) => [s.code, s]),
);

// 6 approved ads from V2__seed.sql
export const ADS = [
  {
    id: 1,
    advertiser: 'Metro Transit',
    title: 'Monthly pass, half the hassle',
    body: 'Load your monthly pass online and tap through every gate on all three lines.',
    kind: 'transit-pass',
    targetLine: null,
    targetStation: null,
  },
  {
    id: 2,
    advertiser: 'Riverside Farmers Market',
    title: 'Fresh every Saturday',
    body: 'Riverside Farmers Market - next to Riverside Station, 8 am to 2 pm.',
    kind: 'farmers-market',
    targetLine: null,
    targetStation: 'B24',
  },
  {
    id: 3,
    advertiser: 'Metro Public Library',
    title: 'Library Week',
    body: 'Free workshops, author talks and a late-night reading room at Central Square.',
    kind: 'library-pdf',
    pages: 2,
    targetLine: null,
    targetStation: null,
  },
  {
    id: 4,
    advertiser: 'Maplewood Music Festival',
    title: 'Maplewood Music Festival',
    body: 'Three stages, one weekend. Take the Red line to Maplewood Station.',
    kind: 'music-festival',
    targetLine: 'R',
    targetStation: null,
  },
  {
    id: 5,
    advertiser: 'Hilltop Bakery',
    title: 'Warm bread at Hilltop',
    body: 'Show your transit pass for 10% off any loaf.',
    kind: 'bakery',
    targetLine: null,
    targetStation: null,
  },
  {
    id: 6,
    advertiser: 'Metro Waste Services',
    title: 'Recycle right',
    body: 'Rinse containers, flatten boxes, and keep plastic bags out of the blue bin.',
    kind: 'text',
    targetLine: null,
    targetStation: null,
  },
];

export const WEATHER_PRESETS = [
  {
    id: 'calgary',
    city: 'Calgary, CA',
    newsFilter: 'Calgary',
    temp: -8,
    feelsLike: -13,
    humidity: 52,
    wind: '11km/h',
    condition: 'Overcast',
    icon: 'cloud',
  },
  {
    id: 'toronto',
    city: 'Toronto, CA',
    newsFilter: 'Toronto',
    temp: -2,
    feelsLike: -7,
    humidity: 74,
    wind: '19km/h',
    condition: 'Light snow',
    icon: 'snow',
  },
  {
    id: 'vancouver',
    city: 'Vancouver, CA',
    newsFilter: 'Vancouver',
    temp: 9,
    feelsLike: 7,
    humidity: 86,
    wind: '14km/h',
    condition: 'Rain showers',
    icon: 'rain',
  },
  {
    id: 'tokyo',
    city: 'Tokyo, JP',
    newsFilter: 'Tokyo',
    temp: 18,
    feelsLike: 17,
    humidity: 44,
    wind: '9km/h',
    condition: 'Clear sky',
    icon: 'sun',
  },
  {
    id: 'storm',
    city: 'Chicago, US',
    newsFilter: 'Chicago',
    temp: 14,
    feelsLike: 12,
    humidity: 81,
    wind: '32km/h',
    condition: 'Thunderstorm',
    icon: 'storm',
  },
];

export const NEWS_NOTICES = [
  {
    title: 'Red, Green and Blue lines are running on regular schedules today.',
    source: 'Metro Transit',
  },
  {
    title: 'Willow Grove is the only station served by all three lines.',
    source: 'Service Guide',
  },
  {
    title:
      'Change between the Red and Blue lines at Pine Grove, Willow Grove, Riverside and Mill Creek.',
    source: 'Transfer Info',
  },
  {
    title: 'Please let passengers off the train before boarding.',
    source: 'Rider Etiquette',
  },
  {
    title: 'Lost something on the train? Lost and found is at Central Square Station.',
    source: 'Customer Care',
  },
  {
    title: 'Tap your transit pass or contactless card at any fare gate for seamless transfers.',
    source: 'Metro Transit',
  },
];

// 12 trains: 1-4 Red, 5-8 Blue, 9-12 Green (matches portfolio screenshot)
const TRAIN_LINE_ORDER = ['R', 'B', 'G'];

export function createInitialTrains() {
  const trains = [];
  let number = 1;
  for (const lineCode of TRAIN_LINE_ORDER) {
    const stations = STATIONS_BY_LINE[lineCode];
    for (let k = 0; k < 4; k++) {
      // Place Train 7 at Riverdale Station (B38, index 37) heading towards Northside
      // so the initial view closely mirrors the Subway Screen Plus showcase.
      let index = Math.floor((k * stations.length) / 4) % stations.length;
      let forward = k % 2 === 0;
      if (number === 7) {
        index = 37; // B38 Riverdale Station
        forward = false; // Towards Northside Station
      }
      trains.push({
        number,
        line: lineCode,
        index,
        forward,
        holdTicks: 0,
        delaySeconds: 0,
        delayed: false,
      });
      number++;
    }
  }
  return trains;
}

export function stepTrains(trains, tick) {
  return trains.map((train) => {
    const stations = STATIONS_BY_LINE[train.line];
    // Realistic delay simulation on Train 7 during ticks 8..10 mod 12
    const shouldHold = train.number === 7 && tick % 12 >= 8 && tick % 12 <= 10;
    if (shouldHold) {
      const holdTicks = train.holdTicks + 1;
      const delaySeconds = holdTicks * 90;
      return {
        ...train,
        holdTicks,
        delaySeconds,
        delayed: delaySeconds > 60,
      };
    }

    let { index, forward } = train;
    if (forward) {
      if (index >= stations.length - 1) {
        forward = false;
        index = stations.length - 2;
      } else {
        index += 1;
      }
    } else {
      if (index <= 0) {
        forward = true;
        index = 1;
      } else {
        index -= 1;
      }
    }

    return {
      ...train,
      index,
      forward,
      holdTicks: 0,
      delaySeconds: 0,
      delayed: false,
    };
  });
}

export function getTrainContext(train) {
  const stations = STATIONS_BY_LINE[train.line];
  const step = train.forward ? 1 : -1;
  const current = stations[train.index];
  const prevIdx = train.index - step;
  const previous =
    prevIdx >= 0 && prevIdx < stations.length ? stations[prevIdx] : null;

  const upcoming = [];
  for (let k = 1; k <= 4; k++) {
    const idx = train.index + k * step;
    if (idx >= 0 && idx < stations.length) {
      const etaMinutes = Math.max(
        1,
        Math.ceil((k * 120 + train.delaySeconds) / 60),
      );
      upcoming.push({ station: stations[idx], etaMinutes });
    }
  }

  const destination = train.forward
    ? stations[stations.length - 1]
    : stations[0];

  return {
    current,
    previous,
    next: upcoming[0]?.station || null,
    upcoming,
    destination,
    isTerminal: upcoming.length === 0,
  };
}

export function composeAnnouncement(train, ctx) {
  if (!ctx.next) {
    return `This is ${ctx.current.name}, the last stop of this train. Please take all your belongings.`;
  }
  let text = `Next stop: ${ctx.next.name}.`;
  if (ctx.next.transferLines.length > 0) {
    const names = ctx.next.transferLines.map((c) => LINES[c].name);
    if (names.length === 1) {
      text += ` You can change your train to the ${names[0]} line.`;
    } else {
      text += ` You can change your train to the ${names.join(' or ')} lines.`;
    }
  }
  const stations = STATIONS_BY_LINE[train.line];
  const nextIsTerminal =
    ctx.next.code === stations[0].code ||
    ctx.next.code === stations[stations.length - 1].code;
  if (nextIsTerminal) {
    text += ' This is the last stop.';
  }
  return text;
}

export function getEligibleAds(train, ctx) {
  const upcomingCodes = new Set([
    ctx.current.code,
    ...ctx.upcoming.map((u) => u.station.code),
  ]);

  const matched = ADS.filter((ad) => {
    if (ad.targetLine && ad.targetLine !== train.line) return false;
    if (ad.targetStation && !upcomingCodes.has(ad.targetStation)) return false;
    return true;
  });

  // Prioritize geofenced ads first (matching Advertisement.matchesContext)
  return matched.sort((a, b) => {
    const aTargeted = a.targetLine || a.targetStation ? 0 : 1;
    const bTargeted = b.targetLine || b.targetStation ? 0 : 1;
    return aTargeted - bTargeted;
  });
}
