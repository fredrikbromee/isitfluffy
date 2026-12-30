// Season and day rules shared by the browser pages and the Node scripts.
// A season runs Nov 1 - Apr 30 and is identified by its starting year (2026 = 2026-27).
// Until the next Nov 1, the latest season still counts as the current one.

const SWEDISH_DATE_HOUR = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Stockholm',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23' // Midnight must be 00; hour12: false gives 24 in some Node versions
});

/**
 * Get the day (08:00-08:00 Swedish time) an hourly SMHI observation belongs to
 *
 * SMHI timestamps mark the END of the hour, so 08:00 covers 07:00-08:00 and
 * belongs to the previous day. Day N is the timestamps 09:00 on N to 08:00 on N+1.
 * @param {Date} timestamp
 * @returns {string} Day as YYYY-MM-DD
 */
function getObservationDay(timestamp) {
  const parts = {};
  for (const { type, value } of SWEDISH_DATE_HOUR.formatToParts(timestamp)) {
    parts[type] = Number(value);
  }
  const dayOffset = parts.hour <= 8 ? -1 : 0;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day + dayOffset))
    .toISOString()
    .slice(0, 10);
}

/**
 * Get the starting year of the season a date belongs to
 * @param {string} dateStr - Date as YYYY-MM-DD
 */
function getSeasonStartYear(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  return month >= 11 ? year : year - 1;
}

/**
 * Get the starting year of the current season (Swedish time)
 */
function getCurrentSeasonStartYear() {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Stockholm',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
  return getSeasonStartYear(today);
}

/**
 * Check if a date is within a season (Nov 1 - Apr 30)
 * @param {string} dateStr - Date as YYYY-MM-DD
 * @param {number} startYear - Starting year of the season
 */
function isInSeason(dateStr, startYear) {
  return dateStr >= `${startYear}-11-01` && dateStr <= `${startYear + 1}-04-30`;
}

/**
 * Keep only the rows within a season (Nov 1 - Apr 30)
 * @param {Array<Object>} rows - Rows with a YYYY-MM-DD date
 * @param {number} startYear - Starting year of the season
 */
function filterSeasonRows(rows, startYear) {
  return rows.filter(row => isInSeason(row.date, startYear));
}

/**
 * Get historic data filename for a season
 * @param {number} startYear - e.g. 2024 for 2024-25
 * @returns {string} Filename like "agg2425.csv"
 */
function getSeasonFilename(startYear) {
  const year1 = String(startYear).slice(-2);
  const year2 = String(startYear + 1).slice(-2);
  return `agg${year1}${year2}.csv`;
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getObservationDay,
    getSeasonStartYear,
    getCurrentSeasonStartYear,
    isInSeason,
    filterSeasonRows,
    getSeasonFilename
  };
}
