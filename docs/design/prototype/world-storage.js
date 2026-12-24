// Reads and writes the prototype world snapshot in IndexedDB for both maps and the timeline.
function openWorldStorage({sample, defaults, readWorld, replaceWorld}) {
  // One atomic snapshot. IndexedDB clones Blob references without base64 expansion.
  let db, failedStorage = false;
  function unavailable() {
    failedStorage = true;
    window.dispatchEvent(new Event("world-storage-error"));
  }
  const ready = new Promise(resolve => {
    function failed() { unavailable(); resolve(); }
    try {
      const request = indexedDB.open("inner-islands",1);
      request.onupgradeneeded = () => request.result.createObjectStore("history");
      request.onerror = request.onblocked = failed;
      request.onsuccess = () => {
        const connection = request.result;
        const read = connection.transaction("history").objectStore("history").get("world");
        read.onerror = failed;
        read.onsuccess = () => {
          const world = read.result;
          // Never write the sample over an unrecognised snapshot.
          if (world && ![2,sample.version].includes(world.version)) return failed();
          db = connection;
          if (world?.version===2) {
            replaceWorld({...world,...structuredClone(defaults)});
            return save().then(resolve);
          }
          if (world) replaceWorld(world);
          resolve();
        };
      };
    } catch { failed(); }
  });
  function save() {
    return new Promise(resolve => {
      function failed() { unavailable(); resolve(false); }
      try {
        const tx = db.transaction("history","readwrite");
        tx.onabort = failed;
        tx.oncomplete = () => resolve(true);
        tx.objectStore("history").put(readWorld(),"world");
        tx.commit();
      } catch { failed(); }
    });
  }

  return {ready, save, get failedStorage() { return failedStorage; }};
}
