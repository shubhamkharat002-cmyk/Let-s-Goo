import countries from "./countries.json";
import india from "./india.json";
import { MapContainer, GeoJSON, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";
import { motion, animate } from "framer-motion";
export default function ExploreMap({ places, plan, country = "India" }) {
  const [count, set] = useState(0);
  return (
    <motion.section
      onViewportEnter={() =>
        animate(0, places.length, { onUpdate: (v) => set(Math.round(v)) })
      }
      viewport={{ once: true }}
    >
      <h2>
        {places.length === 1
          ? places[0][0] + " · Approximate area"
          : "Explore " + count + " destinations"}
      </h2>
      <MapContainer
        className="h-96 rounded-2xl z-0"
        center={places.length === 1 ? [places[0][4], places[0][5]] : [22, 79]}
        zoom={
          places.length === 1
            ? ["Singapore", "Maldives"].includes(country)
              ? 8
              : 5
            : 3.7
        }
        zoomSnap={0.1}
        minZoom={3}
        maxZoom={8}
        scrollWheelZoom={false}
      >
        {(country === "India" || countries[country]) && (
          <GeoJSON
            data={countries[country] || india}
            style={{
              fillColor: "#fff",
              fillOpacity: 1,
              color: "#8abde5",
              weight: 1,
            }}
          />
        )}
        {places.map(([name, , , , lat, lng, desc]) => (
          <CircleMarker
            key={name}
            center={[lat, lng]}
            radius={8}
            pathOptions={{
              fillColor: "#008cff",
              color: "white",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <b>{name}</b>
              <p>{desc}</p>
              <button onClick={() => plan(name)}>Find holidays →</button>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </motion.section>
  );
}
