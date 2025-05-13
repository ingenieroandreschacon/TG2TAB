
let map;

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 4.60971, lng: -74.08175 },
    zoom: 6
  });

  fetch("http://localhost:8080/api/location/status")
    .then(res => res.json())
    .then(data => {
      renderVehicleList(data);
    })
    .catch(error => console.error("Error:", error));
}

function renderVehicleList(vehicles) {
  const list = document.getElementById("vehicle-list");
  list.innerHTML = "";

  vehicles.forEach(v => {
    const item = document.createElement("li");
    item.className = "vehicle-item";
    item.innerHTML = `
      <strong>${v.serviceCode}</strong><br>
      <small>${v.address}</small><br>
      <small>${v.state}</small>
    `;
    list.appendChild(item);
  });
}
