app.js
// ── මේඝ නිවාසය AR — app.js ────────────────────────────

// Your school field GPS coordinates
const TARGET = {
  lat: 6.926249,
  lng: 81.350763
};
const GEOFENCE = 80; // metres — only works within 80m of field

// Calculate distance between two GPS points
function getDistance(uLat, uLng) {
  const R = 6371000;
  const dLat = (uLat - TARGET.lat) * Math.PI / 180;
  const dLng = (uLng - TARGET.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat/2)**2 +
    Math.cos(TARGET.lat * Math.PI/180) *
    Math.cos(uLat * Math.PI/180) *
    Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Show one screen, hide all others
function showScreen(id) {
  ['landing','gate','loader','hud'].forEach(s => {
    const el = document.getElementById(s);
    if(el) el.style.display = 'none';
  });
  document.getElementById('ar-scene').style.display = 'none';
  const t = document.getElementById(id);
  if(t) t.style.display = 'flex';
}

// Open Google Maps navigation to school field
function openMaps() {
  window.open(
    `https://maps.google.com/?q=6.926249,81.350763`,
    '_blank'
  );
}


// Apply precise VPS coordinates to each model
function applyAnchors() {
  const items = [
    { id:'mascot-e',   lat:TARGET.lat,          lng:TARGET.lng,          alt:100 },
    { id:'athletes-e', lat:TARGET.lat,          lng:TARGET.lng-0.000018, alt:100 },
    { id:'trophy-e',   lat:TARGET.lat,          lng:TARGET.lng+0.000018, alt:100 },
    { id:'flag-e',     lat:TARGET.lat+0.000027, lng:TARGET.lng,          alt:100 }
  ];
  items.forEach(item => {
    const el = document.getElementById(item.id);
    if(el) el.setAttribute('gps-new-entity-place', {
      latitude:  item.lat,
      longitude: item.lng,
      altitude:  item.alt
    });
  });
}

// Share experience using phone's native share sheet
async function shareExperience() {
  try {
    const canvas = document.querySelector('canvas');
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));
    const file = new File([blob], 'megha-house-ar.jpg', {type:'image/jpeg'});
    if(navigator.canShare?.({files:[file]})) {
      await navigator.share({
        title: 'මේඝ නිවාසය AR 🔵',
        text:  'Blue House AR Experience — Mo/Obbegoda Secondary School!',
        files: [file]
      });
    } else {
      alert('Screenshot ගෙන share කරන්න!');
    }
  } catch(e) { console.error(e); }
}

// ── MAIN: tap "Begin" button triggers this ─────────────
function startExperience() {
  showScreen('loader');
  document.getElementById('loader').style.display = 'flex';
  document.getElementById('load-msg').textContent = 'ස්ථානය පරීක්ෂා කරමින්...';

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const dist = getDistance(
        pos.coords.latitude,
        pos.coords.longitude
      );

      if(dist <= GEOFENCE) {
        // ✅ ON SITE — launch AR
        document.getElementById('load-msg').textContent = 'AR scene load කරමින්...';
        setTimeout(() => {
          document.getElementById('loader').style.display = 'none';
          document.getElementById('ar-scene').style.display = 'block';
          document.getElementById('hud').style.display = 'flex';
          applyAnchors();
          // Show share button after 10 seconds
          setTimeout(() => {
            document.getElementById('share-btn').style.display = 'block';
            document.getElementById('hud-pill').textContent = 'Share කරන්න 🔵';
          }, 10000);
        }, 1500);

      } else {
        // ❌ NOT ON SITE — show gate with distance
        const distStr = dist < 1000
          ? `ඔබ ${Math.round(dist)}m දුරින් සිටී`
          : `ඔබ ${(dist/1000).toFixed(1)}km දුරින් සිටී`;
        document.getElementById('dist-text').textContent = distStr;
        document.getElementById('loader').style.display = 'none';
        document.getElementById('gate').style.display = 'flex';
      }
    },
    (err) => {
      // GPS failed
      document.getElementById('dist-text').textContent =
        'GPS enable කරන්න';
      document.getElementById('loader').style.display = 'none';
      document.getElementById('gate').style.display = 'flex';
    },
    { enableHighAccuracy:true, timeout:10000, maximumAge:0 }
  );
}