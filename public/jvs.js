const socket = io();
const markers = {}; 
const bounds = L.latLngBounds();

// Join the room using roomKey
socket.emit('joinRoom', window.roomKey, (success) => {
    if (success) {
        console.log('Successfully joined room:', window.roomKey);
        
    } else {
        console.error('Failed to join room:', window.roomKey);
    }
});
if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude, accuracy } = position.coords;
            console.log(`Latitude: ${latitude}, Longitude: ${longitude}, Accuracy: ${accuracy} meters`, window.roomKey);

            // Emit the location to the server with the roomKey
            socket.emit("send-location", { latitude, longitude, namee: window.namee, roomKey: window.roomKey });
        },
        (error) => {
            console.log("Geolocation error:", error);
        },
        {
            enableHighAccuracy: true,
            timeout: 300,
            maximumAge: 0
        }
    );
} else {
    console.log("Geolocation is not supported by this browser.");
}

const map = L.map('map').setView([51.505, -0.09], 10);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

socket.on("received-location", (data) => {
    console.log("Location received:", data);
    
    const { id, latitude, longitude, namee: receivedName } = data;
    const latLng = [latitude, longitude];

    if (markers[id]) {
        markers[id].setLatLng(latLng);
    } else {
        markers[id] = L.marker(latLng).addTo(map)
            .bindPopup(receivedName)
            .openPopup();
    }

    bounds.extend(latLng);
    map.fitBounds(bounds, { padding: [50, 50] });
});
