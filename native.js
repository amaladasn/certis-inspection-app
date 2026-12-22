/* Used only inside the Android app (APK). In the browser it does nothing.
   Android's in-app browser cannot share or download files by itself,
   so this sends the results file through Android's own Share and Files. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins;
  function toB64(blob) {
    return new Promise(function (ok, bad) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1]); };
      r.onerror = bad; r.readAsDataURL(blob);
    });
  }
  async function saveAndShare(blob, name) {
    var data = await toB64(blob);
    var saved = "";
    try {
      await P.Filesystem.writeFile({ path: "Certis Inspection/" + name, data: data, directory: "DOCUMENTS", recursive: true });
      saved = "Documents/Certis Inspection/" + name;
    } catch (e) {}
    var c = await P.Filesystem.writeFile({ path: name, data: data, directory: "CACHE" });
    await P.Share.share({ title: name, files: [c.uri], dialogTitle: "Send results file" });
    return saved;
  }
  navigator.canShare = function (d) { return !!(d && d.files && d.files.length); };
  navigator.share = async function (d) {
    var f = d.files[0];
    await saveAndShare(f, f.name);
  };
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[download]") : null;
    if (!a || !a.href || a.href.indexOf("blob:") !== 0) return;
    ev.preventDefault();
    fetch(a.href).then(function (r) { return r.blob(); })
      .then(function (b) { return saveAndShare(b, a.getAttribute("download") || "results.json"); })
      .then(function (where) { if (where) alert("Saved on this device: " + where); })
      .catch(function (e) { alert("Could not save the file: " + e); });
  }, true);
})();
