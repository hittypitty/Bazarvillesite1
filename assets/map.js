/* Live 3D map on the Contact page: MapLibre GL + OpenFreeMap (OpenStreetMap data). Free, no API key, no billing.
   Data © OpenStreetMap contributors, tiles by OpenFreeMap / OpenMapTiles (attribution is shown on the map).
   PIN POSITION: set SHOP below to the exact shop location (Google Maps → long-press the shop → copy the two numbers). */
(function(){
  var SHOP = { lat: 23.2300, lng: 77.4300 };   // approximate Malviya Nagar, Bhopal — replace with the exact pin
  var el = document.getElementById("bzMap"); if(!el) return;
  var started = false;
  function css(href){ var l=document.createElement("link"); l.rel="stylesheet"; l.href=href; document.head.appendChild(l); }
  function js(src, ok, bad){ var s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=bad; document.head.appendChild(s); }
  function fail(){ el.innerHTML = '<p style="padding:24px;margin:0">The map could not load. Use the “Get directions” button instead.</p>'; }
  function start(){
    if(started) return; started = true;
    css("https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css");
    js("https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", function(){
      try{
        var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
        var map = new maplibregl.Map({ container: el, style: "https://tiles.openfreemap.org/styles/liberty",
          center: [SHOP.lng, SHOP.lat], zoom: 16, pitch: reduce ? 0 : 55, bearing: reduce ? 0 : -17, attributionControl: { compact: true }, cooperativeGestures: true });
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
        var pin = document.createElement("div"); pin.setAttribute("aria-label","Bazarville shop");
        pin.style.cssText = "width:22px;height:22px;border-radius:50% 50% 50% 0;background:#111;border:3px solid #c6f432;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,.35)";
        new maplibregl.Marker({ element: pin, anchor: "bottom" }).setLngLat([SHOP.lng, SHOP.lat])
          .setPopup(new maplibregl.Popup({ offset: 22 }).setHTML("<b>Bazarville</b><br>Shop 6, Ram Laxmi Parisar,<br>Malviya Nagar, Bhopal")).addTo(map);
      }catch(e){ fail(); }
    }, fail);
  }
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(en, ob){ if(en[0].isIntersecting){ ob.disconnect(); start(); } }, { rootMargin: "300px" }).observe(el);
  } else start();
})();
