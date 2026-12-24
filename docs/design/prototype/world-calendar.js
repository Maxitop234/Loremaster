// Formats the sample calendar and orders points for the world store and timeline.
const worldCalendar = (() => {
  const months = ["Rime","Drift","Swell","Flood","Ebb","Hush"];
  const tracks = ["Inner islands","Pilots"];
  const era = point => point.year < 0 ? "Before Sounding" : "After Sounding";
  const year = point => Math.abs(point.year) + (point.year < 0 ? " BS" : " AS");
  const day = point => point.day + (point.duration ? "–" + (point.day+point.duration) : "") + " " + months[point.month];
  const date = point => day(point) + ", " + year(point);
  const start = point => point.month*30+point.day-1;
  const tick = point => point.year*180+start(point);
  const snapshotDate = point => point.day+" "+months[point.month]+", "+year(point);
  return {months, tracks, era, year, day, date, start, tick, snapshotDate};
})();
