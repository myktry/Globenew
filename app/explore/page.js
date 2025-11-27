'use client';

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from 'next/link';
import dynamic from 'next/dynamic';
const InteractiveGlobe = dynamic(() => import('../components/InteractiveGlobe'), { ssr: false });
import CountryInfo from "../components/CountryInfo";
import Button, { IconButton } from "../components/UIButton";

export default function GlobePage() {
  const [countries, setCountries] = useState({ features: [] });
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isHoveringCountry, setIsHoveringCountry] = useState(false); // New state
  const countryInfoRef = useRef(null);

  // Fetch country data
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const geoJsonResponse = await fetch(
          "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson"
        );
        const geoJsonData = await geoJsonResponse.json();

        let countriesData = [];
        try {
          const response = await fetch(
            "https://restcountries.com/v3.1/all?fields=name,population,languages,capital,region,currencies,timezones,area,cca2,cca3"
          );
          if (response.ok) {
            const allData = await response.json();
            // Filter out US territories to avoid confusion with main USA
            countriesData = allData.filter(c => {
              const name = c?.name?.common?.toLowerCase() || '';
              return !name.includes('minor outlying') && 
                     !(name.includes('virgin islands') && name.includes('united states'));
            });
          }
        } catch (error) {
          countriesData = [];
        }

        const countryMap = new Map();
        countriesData.forEach((country) => {
          if (country.name?.common) {
            const variations = [
              country.name.common.toLowerCase(),
              country.name.official?.toLowerCase(),
              country.name.common.toLowerCase().replace(/\s+/g, " "),
              country.name.official?.toLowerCase().replace(/\s+/g, " "),
            ].filter(Boolean);

            // Add common aliases for countries that have different names in GeoJSON vs Rest Countries API
            const commonName = country.name.common.toLowerCase();
            
            if (commonName.includes("united states")) {
              variations.push("united states of america", "usa", "us", "america");
            }
            if (commonName.includes("united kingdom")) {
              variations.push("england", "great britain", "britain", "uk");
            }
            if (commonName === "russia" || commonName.includes("russian federation")) {
              variations.push("russia", "russian federation");
            }
            if (commonName === "china" || commonName.includes("people's republic")) {
              variations.push("china", "people's republic of china");
            }
            if (commonName === "south korea" || commonName.includes("korea") && !commonName.includes("north")) {
              variations.push("south korea", "korea", "republic of korea");
            }
            if (commonName === "north korea" || commonName.includes("democratic people")) {
              variations.push("north korea", "democratic people's republic of korea");
            }
            if (commonName === "czechia" || commonName.includes("czech republic")) {
              variations.push("czechia", "czech republic");
            }
            if (commonName === "congo" || commonName === "republic of the congo") {
              variations.push("congo", "republic of the congo", "congo-brazzaville");
            }
            if (commonName === "dr congo" || commonName.includes("democratic republic of the congo")) {
              variations.push("dr congo", "democratic republic of the congo", "congo-kinshasa");
            }
            if (commonName === "côte d'ivoire" || commonName === "ivory coast") {
              variations.push("côte d'ivoire", "cote d'ivoire", "cote d ivoire", "ivory coast");
            }
            if (commonName === "eswatini" || commonName === "swaziland") {
              variations.push("eswatini", "swaziland");
            }
            if (commonName === "timor-leste" || commonName === "east timor") {
              variations.push("timor-leste", "east timor");
            }
            if (commonName === "myanmar" || commonName === "burma") {
              variations.push("myanmar", "burma");
            }
            if (commonName === "cabo verde" || commonName === "cape verde") {
              variations.push("cabo verde", "cape verde");
            }
            if (commonName === "north macedonia" || commonName === "macedonia") {
              variations.push("north macedonia", "macedonia");
            }
            if (commonName === "tanzania" || commonName.includes("united republic")) {
              variations.push("tanzania", "united republic of tanzania");
            }
            if (commonName === "laos" || commonName.includes("lao people")) {
              variations.push("laos", "lao people's democratic republic");
            }
            if (commonName === "vietnam" || commonName === "viet nam") {
              variations.push("vietnam", "viet nam");
            }
            if (commonName === "palestine" || commonName === "west bank") {
              variations.push("palestine", "west bank", "palestinian territories");
            }
            if (commonName === "bahamas" || commonName === "the bahamas") {
              variations.push("bahamas", "the bahamas");
            }
            if (commonName === "gambia" || commonName === "the gambia") {
              variations.push("gambia", "the gambia");
            }

            variations.forEach((variation) => {
              if (variation && !countryMap.has(variation)) countryMap.set(variation, country);
            });
          }
        });

        const features = geoJsonData.features.map((feature) => {
          const countryName =
            feature.properties?.NAME || feature.properties?.name || feature.properties?.ADMIN || "Unknown Country";
          let countryData = null;

          const searchTerm = countryName.toLowerCase().trim();
          if (countryMap.has(searchTerm)) {
            countryData = countryMap.get(searchTerm);
          } else {
            for (const [key, value] of countryMap.entries()) {
              if (key.includes(searchTerm) || searchTerm.includes(key)) {
                countryData = value;
                break;
              }
            }
          }

          if (!countryData) {
            // Special handling for territories and unknown countries
            countryData = {
              name: { common: countryName, official: countryName },
              capital: ["N/A"],
              population: 0,
              area: 0,
              region: "N/A",
              subregion: "N/A",
              currencies: {},
              languages: {},
              timezones: [],
              cca2: "XX",
              cca3: "XXX",
            };
          }

          return {
            ...feature,
            properties: { ...feature.properties, name: countryName, countryData },
          };
        });

        setCountries({ features });
        setLoading(false);
      } catch (error) {
        console.error("Error processing data:", error);
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  const handleCountryClick = useCallback((countryData) => {
    setSelectedCountry(countryData);
  }, []);

  const handleCloseCountryInfo = useCallback(() => {
    setSelectedCountry(null);
  }, []);

  const handleGlobeBackgroundClick = useCallback(() => {
    if (selectedCountry) {
      setSelectedCountry(null);
    }
  }, [selectedCountry]);

  const handleCountryHover = useCallback((hovering) => {
    setIsHoveringCountry(hovering);
  }, []);

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === "Escape" && selectedCountry) {
        setSelectedCountry(null);
      }
    };
    
    if (selectedCountry) {
      document.addEventListener("keydown", handleKeyPress);
    }
    
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [selectedCountry]);

  return (
    <div
      className="relative flex h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800"
      onClick={(e) => e.target === e.currentTarget && selectedCountry && setSelectedCountry(null)}
    >
      {/* Back Button */}
      <div className="absolute z-[9999] top-0 left-0 flex items-center">
        <Link
          href="/"
          aria-label="Back to Home"
          className="inline-flex items-center gap-2"
          style={{ marginLeft: "12px", marginTop: "8px" }}
        >
          <IconButton ariaLabel="Back to home" size={40} style={{ backdropFilter: 'blur(6px)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M15 18l-6-6 6-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>
        </Link>
      </div>

      {/* Globe Container */}
      <div
        className="flex-1 max-w-[calc(100vw-320px)] globe-container relative z-0"
        onDoubleClick={() => selectedCountry && setSelectedCountry(null)}
      >
        <InteractiveGlobe
          countries={countries}
          onCountryClick={handleCountryClick}
          selectedCountry={selectedCountry}
          loading={loading}
          onBackgroundClick={handleGlobeBackgroundClick}
          isHoveringCountry={isHoveringCountry}       // Pass the hover state
          onCountryHover={handleCountryHover}         // Pass hover callback
        />
      </div>

      {/* Country Info Panel */}
      <div
        ref={countryInfoRef}
        className="bg-transparent"
        style={{ paddingTop: "40px", width: "300px", minWidth: "300px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <CountryInfo country={selectedCountry} onClose={handleCloseCountryInfo} />
      </div>
    </div>
  );
}
