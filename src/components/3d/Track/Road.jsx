import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { addCollision, clearCollisions } from '../../../stores/gameStore';
import * as THREE from 'three';

// City size 800x800m - MEGA CITY
const CITY_SIZE = 800;
const HALF = CITY_SIZE / 2;

export default function Road() {
    useEffect(() => {
        clearCollisions();
    }, []);

    return (
        <group>
            {/* Ground */}
            <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[CITY_SIZE + 400, CITY_SIZE + 400]} />
                <meshStandardMaterial color="#3d6b1e" roughness={1} />
            </mesh>

            {/* City walls */}
            <CityWalls />

            {/* Road network */}
            <RoadNetwork />

            {/* River - widened */}
            <River />

            {/* === BRIDGES === */}
            {/* Bridges where horizontal roads cross the river at X=70 */}
            <Bridge position={[70, 0.1, 0]} /> {/* Main Road Center */}
            <Bridge position={[70, 0.1, 100]} /> {/* Ring Road Inner */}
            <Bridge position={[70, 0.1, -100]} /> {/* Ring Road Inner */}
            <Bridge position={[70, 0.1, 300]} /> {/* Ring Road Outer */}
            <Bridge position={[70, 0.1, -300]} /> {/* Ring Road Outer */}

            {/* === ZONA SEBELUMNYA === */}
            <WelcomeArch position={[0, 0, -380]} />
            <Zoo position={[-300, 0, 50]} /> {/* Moved slightly */}
            <Farm position={[300, 0, 150]} /> {/* Moved slightly */}

            {/* === ZONA BARU MEGA UPDATE === */}
            <BeachZone position={[350, 0, 0]} /> {/* East Side Beach */}
            <IndustrialZone position={[-250, 0, -250]} /> {/* North West Industrial */}
            <Airport position={[-300, 0, 300]} /> {/* South West Airport */}
            <TrainStation position={[365, 0, -100]} /> {/* Near East Track */}
            <TrainStation position={[365, 0, 100]} /> {/* Near East Track */}

            {/* === LANDMARK UTAMA (Shifted off Main Roads) === */}
            <KantorPolisi position={[-150, 0, -140]} />
            <PemadamKebakaran position={[150, 0, -140]} />
            <Masjid position={[-40, 0, -160]} />
            <RumahSakit position={[-150, 0, 120]} />
            <Sekolah position={[150, 0, 120]} />
            <Balaikota position={[-40, 0, 160]} />
            <StadionMini position={[-150, 0, -40]} />

            {/* === TAMAN === */}
            <TamanBesar position={[40, 0, 60]} />
            <TamanKecil position={[-60, 0, 140]} />
            <TamanKecil position={[40, 0, -140]} />
            <Playground position={[-130, 0, 160]} />

            {/* === KOMERSIAL === */}
            <Mall position={[150, 0, 40]} />
            <Pasar position={[-80, 0, -60]} />
            <SPBU position={[130, 0, -80]} />
            <SPBU position={[-130, 0, 80]} />
            <Bioskop position={[130, 0, 80]} />
            <TerminalBus position={[-50, 0, -140]} />
            <Perpustakaan position={[50, 0, 140]} />

            <Hotel position={[50, 0, -80]} />

            {/* === MINIMARKETS (New) === */}
            <Minimarket position={[-50, 0, 50]} color="#1565c0" /> {/* Indomaret style */}
            <Minimarket position={[50, 0, -50]} color="#d32f2f" /> {/* Alfamart style */}
            <Minimarket position={[-250, 0, 50]} color="#d32f2f" />
            <Minimarket position={[250, 0, -150]} color="#1565c0" />

            {/* Outskirt Shops */}
            <Minimarket position={[300, 0, 300]} color="#1565c0" />
            <Minimarket position={[-300, 0, -300]} color="#d32f2f" />

            {/* === PERUMAHAN PADAT (Neighborhoods) - CLEAR OF ROADS === */}
            {/* Central Blocks - Moved away from 0,0 */}
            <BlokPerumahan position={[-150, 0, 50]} rows={3} cols={2} />
            <BlokPerumahan position={[150, 0, 50]} rows={3} cols={2} />
            <BlokPerumahan position={[-150, 0, -50]} rows={2} cols={2} />
            <BlokPerumahan position={[150, 0, -50]} rows={2} cols={2} />

            {/* New Northern Suburbs - Shifted off center lines */}
            <BlokPerumahan position={[-250, 0, 250]} rows={4} cols={3} />
            <BlokPerumahan position={[50, 0, 250]} rows={4} cols={3} /> {/* Shifted X */}
            <BlokPerumahan position={[250, 0, 250]} rows={4} cols={3} />

            {/* New Southern Suburbs */}
            <BlokPerumahan position={[-250, 0, -150]} rows={3} cols={3} />

            {/* === OUTSKIRTS (Pelosok) DENSITY === */}
            {/* North East Corner - Dense */}
            <BlokPerumahan position={[200, 0, -250]} rows={4} cols={3} />
            <BlokPerumahan position={[300, 0, -200]} rows={3} cols={3} />

            {/* South East Corner - Dense */}
            <BlokPerumahan position={[200, 0, 250]} rows={4} cols={3} />

            {/* South West Corner - Dense (near Airport) */}
            <BlokPerumahan position={[-200, 0, 250]} rows={4} cols={3} />
            <BlokPerumahan position={[-100, 0, 300]} rows={3} cols={3} />

            {/* North West Corner - Industrial Residential */}
            <BlokPerumahan position={[-320, 0, -150]} rows={3} cols={2} />

            {/* === PERTOKOAN - CLEAR OF ROADS === */}
            <DeretanRuko position={[-60, 0, -110]} count={4} />
            <DeretanRuko position={[60, 0, -110]} count={4} />
            <DeretanRuko position={[-60, 0, 110]} count={4} />
            <DeretanRuko position={[60, 0, 110]} count={4} />
            {/* Shopping District - Moved from [-200,0,0] to safezone */}
            <DeretanRuko position={[-200, 0, -40]} count={8} />

            {/* === DOWNTOWN SKYSCRAPERS === */}
            <Skyscraper position={[-55, 0, 55]} height={35} color="#37474f" />
            <Skyscraper position={[55, 0, 55]} height={30} color="#455a64" />
            <Skyscraper position={[-55, 0, -55]} height={28} color="#546e7a" />
            <Skyscraper position={[55, 0, -55]} height={32} color="#37474f" />
            {/* New Skyline Additions - Shifted */}
            <Skyscraper position={[-85, 0, 25]} height={45} color="#263238" />
            <Skyscraper position={[85, 0, -25]} height={40} color="#37474f" />
            <Skyscraper position={[-35, 0, -120]} height={50} color="#212121" /> {/* Moved from 0,0,-100 */}

            {/* === UTILITAS KOTA === */}
            <WaterTower position={[-350, 0, -350]} />
            <RadioTower position={[350, 0, -350]} />

            {/* === POHON & DEKORASI === */}
            <ForestAround />
            <StreetLamps />
            <Pedestrians />
            <StreetFurniture />

            <Billboard position={[-50, 0, -75]} />
            <Billboard position={[50, 0, 75]} />
            <FlowerBeds />
            <AirMancurKota position={[35, 0, 35]} />
            <TrafficLights />
            <PhoneBooths />

            {/* === ZONA SEBELUMNYA === */}
            <WelcomeArch position={[0, 0, -380]} />
            <Zoo position={[-300, 0, 50]} /> {/* Moved slightly */}
            <Farm position={[300, 0, 150]} /> {/* Moved slightly */}
            <TrainSystem />

            {/* === LALU LINTAS AI === */}
            <AITraffic />

            {/* === PESAWAT TERBANG === */}
            <FlyingAirplane />
        </group>
    );
}

// === ZONES ===
function Zoo({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 25);
    }, [position]);

    return (
        <group position={position}>
            {/* Entrance Arch */}
            <mesh position={[0, 6, 15]} castShadow>
                <boxGeometry args={[20, 2, 2]} />
                <meshStandardMaterial color="#388e3c" />
            </mesh>
            <mesh position={[-9, 3, 15]} castShadow>
                <cylinderGeometry args={[1, 1, 6]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[9, 3, 15]} castShadow>
                <cylinderGeometry args={[1, 1, 6]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            {/* Text placeholder */}
            <mesh position={[0, 6, 15.1]}>
                <boxGeometry args={[8, 1, 0.1]} />
                <meshStandardMaterial color="#ffeb3b" />
            </mesh>

            {/* Enclosures */}
            <mesh position={[-15, 1, 0]} castShadow>
                <cylinderGeometry args={[10, 10, 2, 8]} />
                <meshStandardMaterial color="#a1887f" />
            </mesh>
            <mesh position={[15, 1, 0]} castShadow>
                <cylinderGeometry args={[10, 10, 2, 8]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>

            {/* Animals (Abstract) */}
            <mesh position={[-15, 2, 0]} castShadow> {/* Elephant-ish */}
                <boxGeometry args={[4, 3, 6]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            <mesh position={[15, 3, 0]} castShadow> {/* Giraffe-ish */}
                <boxGeometry args={[1.5, 6, 3]} />
                <meshStandardMaterial color="#ffcc80" />
            </mesh>
        </group>
    )
}

function Farm({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 30);
    }, [position]);

    return (
        <group position={position}>
            {/* Barn */}
            <mesh position={[0, 5, 0]} castShadow>
                <boxGeometry args={[20, 10, 30]} />
                <meshStandardMaterial color="#d32f2f" />
            </mesh>
            <mesh position={[0, 12, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
                <boxGeometry args={[15, 15, 30]} />
                <meshStandardMaterial color="#b71c1c" />
            </mesh>

            {/* Silo */}
            <mesh position={[15, 8, -10]} castShadow>
                <cylinderGeometry args={[4, 4, 16, 16]} />
                <meshStandardMaterial color="#cfd8dc" />
            </mesh>
            <mesh position={[15, 17, -10]} castShadow>
                <sphereGeometry args={[4]} />
                <meshStandardMaterial color="#b0bec5" />
            </mesh>

            {/* Hay Bales */}
            {[1, 2, 3].map(i => (
                <mesh key={i} position={[-15, 1.5, i * 5]} castShadow>
                    <cylinderGeometry args={[1.5, 1.5, 3]} rotation={[Math.PI / 2, 0, 0]} />
                    <meshStandardMaterial color="#fdd835" />
                </mesh>
            ))}
        </group>
    )
}

function BeachZone({ position }) {
    useEffect(() => {
        // Collision for water edge if needed, or just let them drive on sand
    }, []);

    return (
        <group position={position}>
            {/* Sand */}
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[150, 400]} />
                <meshStandardMaterial color="#f0e68c" roughness={1} />
            </mesh>

            {/* Water */}
            <mesh position={[100, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[200, 800]} />
                <meshStandardMaterial color="#00bcd4" transparent opacity={0.8} metalness={0.8} roughness={0.1} />
            </mesh>

            {/* Palm Trees */}
            {[-150, -100, -50, 0, 50, 100, 150].map(z => (
                <group key={z} position={[-40, 0, z + Math.random() * 20]}>
                    <mesh position={[0, 4, 0]} castShadow>
                        <cylinderGeometry args={[0.3, 0.5, 8]} />
                        <meshStandardMaterial color="#5d4037" />
                    </mesh>
                    <mesh position={[0, 8, 0]} castShadow>
                        <dodecahedronGeometry args={[3]} />
                        <meshStandardMaterial color="#2e7d32" />
                    </mesh>
                </group>
            ))}

            {/* Umbrellas */}
            {[-120, -20, 80].map(z => (
                <group key={z} position={[-20, 0, z]}>
                    <mesh position={[0, 2.5, 0]} castShadow>
                        <cylinderGeometry args={[0.1, 0.1, 5]} />
                        <meshStandardMaterial color="#fff" />
                    </mesh>
                    <mesh position={[0, 5, 0]} castShadow>
                        <coneGeometry args={[3, 1, 8]} />
                        <meshStandardMaterial color="#e91e63" />
                    </mesh>
                </group>
            ))}
        </group>
    )
}

function IndustrialZone({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 50);
    }, [position]);

    return (
        <group position={position}>
            {/* Factory Floor */}
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[150, 150]} />
                <meshStandardMaterial color="#424242" />
            </mesh>

            {/* Main Factory Building */}
            <mesh position={[-30, 10, 0]} castShadow>
                <boxGeometry args={[60, 20, 100]} />
                <meshStandardMaterial color="#546e7a" />
            </mesh>

            {/* Smokestacks */}
            <mesh position={[20, 25, 20]} castShadow>
                <cylinderGeometry args={[2, 3, 50]} />
                <meshStandardMaterial color="#37474f" />
            </mesh>
            <mesh position={[20, 25, -20]} castShadow>
                <cylinderGeometry args={[2, 3, 50]} />
                <meshStandardMaterial color="#37474f" />
            </mesh>

            {/* Tanks */}
            <mesh position={[50, 8, 30]} castShadow>
                <cylinderGeometry args={[8, 8, 16]} />
                <meshStandardMaterial color="#eceff1" metalness={0.6} />
            </mesh>
            <mesh position={[50, 8, -30]} castShadow>
                <cylinderGeometry args={[8, 8, 16]} />
                <meshStandardMaterial color="#eceff1" metalness={0.6} />
            </mesh>
        </group>
    )
}

function Airport({ position }) {
    return (
        <group position={position}>
            {/* Runway */}
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[80, 500]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            {/* Runway markings */}
            <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2, 450]} />
                <meshStandardMaterial color="#fff" />
            </mesh>

            {/* Terminal */}
            <mesh position={[-60, 8, 0]} castShadow>
                <boxGeometry args={[40, 16, 120]} />
                <meshStandardMaterial color="#cfd8dc" />
            </mesh>
            <mesh position={[-60, 8, 0]}> {/* Windows */}
                <boxGeometry args={[41, 10, 118]} />
                <meshStandardMaterial color="#90caf9" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Control Tower */}
            <mesh position={[-60, 25, 80]} castShadow>
                <cylinderGeometry args={[4, 6, 50]} />
                <meshStandardMaterial color="#eceff1" />
            </mesh>
            <mesh position={[-60, 50, 80]} castShadow>
                <cylinderGeometry args={[8, 6, 8]} />
                <meshStandardMaterial color="#b0bec5" />
            </mesh>
            <mesh position={[-60, 50, 80]}>
                <cylinderGeometry args={[8.1, 6.1, 4]} />
                <meshStandardMaterial color="#0277bd" transparent opacity={0.6} />
            </mesh>
        </group>
    )
}

function TrainStation({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 15);
    }, [position]);

    return (
        <group position={position}>
            {/* Platform */}
            <mesh position={[0, 0.5, 0]} castShadow>
                <boxGeometry args={[10, 1, 60]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[9, 58]} />
                <meshStandardMaterial color="#e0e0e0" />
            </mesh>

            {/* Roof */}
            <mesh position={[0, 4, 0]} rotation={[0, 0, 0.1]}>
                <boxGeometry args={[12, 0.2, 60]} />
                <meshStandardMaterial color="#455a64" />
            </mesh>
            {/* Pillars */}
            {[-20, 0, 20].map(z => (
                <mesh key={z} position={[4, 2, z]} castShadow>
                    <cylinderGeometry args={[0.2, 0.2, 4]} />
                    <meshStandardMaterial color="#37474f" />
                </mesh>
            ))}

            {/* Ticket Booth */}
            <mesh position={[-8, 2, 0]} castShadow>
                <boxGeometry args={[6, 4, 10]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[-8, 5, 0]}>
                <boxGeometry args={[6.5, 0.5, 10.5]} />
                <meshStandardMaterial color="#3e2723" />
            </mesh>
        </group>
    )
}

function Minimarket({ position, color = "#ff0000" }) { // Default red (Alfamart-ish), pass blue for Indomaret
    useEffect(() => {
        addCollision(position[0], position[2], 8);
    }, [position]);

    return (
        <group position={position}>
            {/* Building */}
            <mesh position={[0, 2.5, 0]} castShadow>
                <boxGeometry args={[12, 5, 10]} />
                <meshStandardMaterial color="#fafafa" />
            </mesh>

            {/* Glass Front */}
            <mesh position={[0, 2, 5.1]}>
                <planeGeometry args={[10, 3]} />
                <meshStandardMaterial color="#81d4fa" transparent opacity={0.6} metalness={0.5} />
            </mesh>

            {/* Brand Stripe */}
            <mesh position={[0, 4.5, 5.1]}>
                <planeGeometry args={[11, 0.8]} />
                <meshStandardMaterial color={color} />
            </mesh>
            {/* Logo text placeholder */}
            <mesh position={[0, 4.5, 5.15]}>
                <planeGeometry args={[6, 0.4]} />
                <meshStandardMaterial color="#fff" />
            </mesh>
        </group>
    )
}

function TrainSystem() {
    const trainRef = React.useRef();
    useFrame((state) => {
        if (trainRef.current) {
            const t = state.clock.elapsedTime * 8;
            // Larger loop for 800 unit city
            // Loop along Z at X=380
            const z = (t % 1800) - 900; // range -900 to 900
            // visibleZ logic not strictly needed if we just let it run
            trainRef.current.position.set(380, 1.5, z);
        }
    });

    return (
        <group>
            {/* Tracks */}
            <mesh position={[380, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[6, 800]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[378, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.5, 800]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            <mesh position={[382, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.5, 800]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>

            {/* Train */}
            <group ref={trainRef}>
                {/* Engine */}
                <mesh position={[0, 2, 10]} castShadow>
                    <boxGeometry args={[4, 4, 12]} />
                    <meshStandardMaterial color="#212121" />
                </mesh>
                <mesh position={[0, 4.5, 12]} castShadow>
                    <boxGeometry args={[4, 1, 4]} />
                    <meshStandardMaterial color="#212121" />
                </mesh>
                <mesh position={[0, 6, 6]} castShadow>
                    <cylinderGeometry args={[0.5, 0.5, 3]} />
                    <meshStandardMaterial color="#424242" />
                </mesh>
                <mesh position={[0, 2, -4]} castShadow>
                    <boxGeometry args={[3.8, 3.5, 14]} />
                    <meshStandardMaterial color="#1976d2" />
                </mesh>
                <mesh position={[0, 2, -19]} castShadow>
                    <boxGeometry args={[3.8, 3.5, 14]} />
                    <meshStandardMaterial color="#1976d2" />
                </mesh>
            </group>
        </group>
    )
}

// === VEHICLES ===

function TrafficBus({ color }) {
    return (
        <group>
            <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[2.8, 2.5, 10]} />
                <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, 0.5, 3]} castShadow> {/* Wheels */}
                <cylinderGeometry args={[0.5, 0.5, 3]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#111" />
            </mesh>
            <mesh position={[0, 0.5, -3]} castShadow>
                <cylinderGeometry args={[0.5, 0.5, 3]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#111" />
            </mesh>
        </group>
    )
}

function TrafficMotorcycle({ color }) {
    return (
        <group>
            <mesh position={[0, 0.8, 0]} castShadow>
                <boxGeometry args={[0.5, 0.8, 2]} />
                <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, 0.4, 0.8]} castShadow>
                <cylinderGeometry args={[0.4, 0.4, 0.2, 16]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#111" />
            </mesh>
            <mesh position={[0, 0.4, -0.8]} castShadow>
                <cylinderGeometry args={[0.4, 0.4, 0.2, 16]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#111" />
            </mesh>
        </group>
    )
}

// === TRAFFIC UPDATE ===
function AITraffic() {
    // Traffic system with cars aligned to road lanes
    const cars = React.useMemo(() => [
        // Main Road East-West (Extended)
        { id: 1, start: [-390, 4.5], end: [390, 4.5], speed: 15, color: '#e53935', type: 'car' },
        { id: 2, start: [390, -4.5], end: [-390, -4.5], speed: 18, color: '#1e88e5', type: 'bus' },
        { id: 3, start: [-350, 4.5], end: [390, 4.5], speed: 14, color: '#43a047', type: 'motor' },
        { id: 4, start: [350, -4.5], end: [-390, -4.5], speed: 16, color: '#fb8c00', type: 'car' },

        // Main Road North-South (Extended)
        { id: 5, start: [4.5, -390], end: [4.5, 390], speed: 15, color: '#8e24aa', type: 'bus' },
        { id: 6, start: [-4.5, 390], end: [-4.5, -390], speed: 17, color: '#ffffff', type: 'car' },
        { id: 7, start: [4.5, -300], end: [4.5, 390], speed: 25, color: '#00acc1', type: 'motor' },
        { id: 8, start: [-4.5, 300], end: [-4.5, -390], speed: 16, color: '#3949ab', type: 'car' },

        // Inner Ring Roads (+/- 100)
        { id: 9, start: [-190, -96.5], end: [190, -96.5], speed: 20, color: '#546e7a', type: 'car' },
        { id: 10, start: [190, -103.5], end: [-190, -103.5], speed: 22, color: '#fdd835', type: 'bus' },
        { id: 11, start: [-190, 96.5], end: [190, 96.5], speed: 20, color: '#ff5722', type: 'car' },
        { id: 12, start: [190, 103.5], end: [-190, 103.5], speed: 22, color: '#8d6e63', type: 'motor' },

        // Outer Ring Roads (+/- 300)
        { id: 13, start: [-390, -296.5], end: [390, -296.5], speed: 25, color: '#546e7a', type: 'bus' },
        { id: 14, start: [390, -303.5], end: [-390, -303.5], speed: 28, color: '#fdd835', type: 'car' },
        { id: 15, start: [-390, 296.5], end: [390, 296.5], speed: 25, color: '#ff5722', type: 'motor' },
        { id: 16, start: [390, 303.5], end: [-390, 303.5], speed: 28, color: '#8d6e63', type: 'car' },
        { id: 17, start: [296.5, -390], end: [296.5, 390], speed: 24, color: '#7b1fa2', type: 'car' },
        { id: 18, start: [-303.5, 390], end: [-303.5, -390], speed: 26, color: '#c62828', type: 'bus' },

    ], []);

    return (
        <group>
            {cars.map(car => (
                <AICar key={car.id} {...car} />
            ))}
        </group>
    );
}

function AICar({ start, end, speed, color, type }) {
    const ref = React.useRef();
    const [offset] = useState(Math.random() * 100);

    useFrame((state) => {
        if (!ref.current) return;
        const dist = Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
        const progress = ((state.clock.elapsedTime * speed + offset) % dist) / dist;

        const dx = end[0] - start[0];
        const dz = end[1] - start[1];

        ref.current.position.x = start[0] + dx * progress;
        ref.current.position.z = start[1] + dz * progress;
        ref.current.rotation.y = Math.atan2(dx, dz);
    });

    return (
        <group ref={ref}>
            {type === 'bus' ? <TrafficBus color={color} /> :
                type === 'motor' ? <TrafficMotorcycle color={color} /> :
                    (
                        <group>
                            <mesh position={[0, 0.5, 0]} castShadow>
                                <boxGeometry args={[1.8, 0.8, 3.5]} />
                                <meshStandardMaterial color={color} />
                            </mesh>
                            <mesh position={[0, 1, -0.2]} castShadow>
                                <boxGeometry args={[1.6, 0.6, 2]} />
                                <meshStandardMaterial color={color} />
                            </mesh>
                            {/* Windows */}
                            <mesh position={[0, 1, -0.2]}>
                                <boxGeometry args={[1.65, 0.5, 2.1]} />
                                <meshStandardMaterial color="#333" />
                            </mesh>
                            {/* Wheels */}
                            <mesh position={[0.8, 0.3, 1]}> <cylinderGeometry args={[0.3, 0.3, 0.2]} rotation={[0, 0, Math.PI / 2]} /> <meshStandardMaterial color="#111" /> </mesh>
                            <mesh position={[-0.8, 0.3, 1]}> <cylinderGeometry args={[0.3, 0.3, 0.2]} rotation={[0, 0, Math.PI / 2]} /> <meshStandardMaterial color="#111" /> </mesh>
                            <mesh position={[0.8, 0.3, -1]}> <cylinderGeometry args={[0.3, 0.3, 0.2]} rotation={[0, 0, Math.PI / 2]} /> <meshStandardMaterial color="#111" /> </mesh>
                            <mesh position={[-0.8, 0.3, -1]}> <cylinderGeometry args={[0.3, 0.3, 0.2]} rotation={[0, 0, Math.PI / 2]} /> <meshStandardMaterial color="#111" /> </mesh>
                        </group>
                    )
            }
        </group>
    );
}

function CityWalls() {
    return (
        <group>
            {/* Decorative brick walls */}
            <mesh position={[0, 2, -HALF]} castShadow>
                <boxGeometry args={[CITY_SIZE + 10, 4, 3]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2, HALF]} castShadow>
                <boxGeometry args={[CITY_SIZE + 10, 4, 3]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.9} />
            </mesh>
            <mesh position={[-HALF, 2, 0]} castShadow>
                <boxGeometry args={[3, 4, CITY_SIZE + 10]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.9} />
            </mesh>
            <mesh position={[HALF, 2, 0]} castShadow>
                <boxGeometry args={[3, 4, CITY_SIZE + 10]} />
                <meshStandardMaterial color="#8d6e63" roughness={0.9} />
            </mesh>

            {/* Gate towers */}
            {[[-20, -HALF], [20, -HALF]].map(([x, z], i) => (
                <mesh key={i} position={[x, 5, z]} castShadow>
                    <boxGeometry args={[8, 10, 6]} />
                    <meshStandardMaterial color="#5d4037" />
                </mesh>
            ))}
            <mesh position={[0, 7, -HALF]} castShadow>
                <boxGeometry args={[50, 3, 4]} />
                <meshStandardMaterial color="#4e342e" />
            </mesh>
        </group>
    );
}

function RoadNetwork() {
    return (
        <group>
            {/* Main cross roads - 20m wide */}
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[20, CITY_SIZE]} />
                <meshStandardMaterial color="#2a2a2a" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[CITY_SIZE, 20]} />
                <meshStandardMaterial color="#2a2a2a" roughness={0.85} />
            </mesh>

            {/* Ring roads - Expanded for 800 size */}
            {[-300, -100, 100, 300].map(pos => (
                <React.Fragment key={pos}>
                    <mesh position={[pos, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                        <planeGeometry args={[14, CITY_SIZE + 20]} />
                        <meshStandardMaterial color="#333" roughness={0.9} />
                    </mesh>
                    <mesh position={[0, 0.01, pos]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                        <planeGeometry args={[CITY_SIZE + 20, 14]} />
                        <meshStandardMaterial color="#333" roughness={0.9} />
                    </mesh>
                </React.Fragment>
            ))}

            {/* Road markings */}
            <RoadMarkings />

            {/* Sidewalks */}
            <Sidewalks />
        </group>
    );
}

function RoadMarkings() {
    const marks = [];
    // Markings for 800 unit roads
    for (let i = -390; i <= 390; i += 12) {
        if (Math.abs(i) > 12) {
            marks.push(
                <mesh key={`h${i}`} position={[i, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[5, 0.2]} />
                    <meshStandardMaterial color="#ffd54f" />
                </mesh>,
                <mesh key={`v${i}`} position={[0, 0.02, i]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.2, 5]} />
                    <meshStandardMaterial color="#ffd54f" />
                </mesh>
            );
        }
    }
    return <group>{marks}</group>;
}

function Sidewalks() {
    const segments = [
        // From -400 to -307 (Outer to Ring)
        [-353.5, 93],
        // From -293 to -107 (Ring to Inner)
        [-200, 186],
        // From -93 to -13 (Inner to Center)
        // Main road is 20 wide (-10 to 10) plus maybe some margin?
        // Let's create a clear gap from -12 to +12
        // So segment -12 to -93. Length 81. Center -52.5
        [-52.5, 81],
        // And +12 to +93
        [52.5, 81],
        // +107 to +293
        [200, 186],
        // +307 to +400
        [353.5, 93]
    ];

    // Helper to create a sidewalk box
    const SidewalkSegment = ({ x, z, width, length, horizontal }) => (
        <mesh position={[x, 0.12, z]}>
            <boxGeometry args={horizontal ? [length, 0.25, width] : [width, 0.25, length]} />
            <meshStandardMaterial color="#9e9e9e" />
        </mesh>
    );

    return (
        <group>
            {/* Main Road Horizontal (Along X axis, at Z=+/-13) */}
            {[-13, 13].map(zOffset => (
                <React.Fragment key={`h-${zOffset}`}>
                    {segments.map((seg, i) => (
                        <React.Fragment key={i}>
                            {/* Left side (negative X) */}
                            <SidewalkSegment x={-seg[0]} z={zOffset} width={4} length={seg[1]} horizontal={true} />
                            {/* Right side (positive X) */}
                            <SidewalkSegment x={seg[0]} z={zOffset} width={4} length={seg[1]} horizontal={true} />
                        </React.Fragment>
                    ))}
                </React.Fragment>
            ))}

            {/* Main Road Vertical (Along Z axis, at X=+/-13) */}
            {[-13, 13].map(xOffset => (
                <React.Fragment key={`v-${xOffset}`}>
                    {segments.map((seg, i) => (
                        <React.Fragment key={i}>
                            {/* Top side (negative Z) */}
                            <SidewalkSegment x={xOffset} z={-seg[0]} width={4} length={seg[1]} horizontal={false} />
                            {/* Bottom side (positive Z) */}
                            <SidewalkSegment x={xOffset} z={seg[0]} width={4} length={seg[1]} horizontal={false} />
                        </React.Fragment>
                    ))}
                </React.Fragment>
            ))}
        </group>
    );
}

function River() {
    return (
        <group>
            {/* Main body of water - Extended for 800 map size */}
            <mesh position={[70, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[25, 1000]} />
                <meshStandardMaterial color="#0288d1" transparent opacity={0.8} roughness={0.05} metalness={0.7} />
            </mesh>
            {/* River banks */}
            <mesh position={[56, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[3, 1000]} />
                <meshStandardMaterial color="#795548" />
            </mesh>
            <mesh position={[84, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[3, 1000]} />
                <meshStandardMaterial color="#795548" />
            </mesh>
            {/* Bridges */}
            <Bridge position={[70, 0, 0]} />
            <Bridge position={[70, 0, 100]} />
        </group>
    );
}

function Bridge({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 1.2, 0]} castShadow>
                <boxGeometry args={[28, 1, 22]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            <mesh position={[0, 1.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[26, 20]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            {[-13, 13].map(x => (
                <mesh key={x} position={[x, 2.2, 0]} castShadow>
                    <boxGeometry args={[0.4, 1.5, 22]} />
                    <meshStandardMaterial color="#607d8b" />
                </mesh>
            ))}
        </group>
    );
}

// === LANDMARKS ===

function KantorPolisi({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 6, 0]} castShadow>
                <boxGeometry args={[28, 12, 20]} />
                <meshStandardMaterial color="#e3f2fd" roughness={0.4} />
            </mesh>
            <mesh position={[0, 11.5, 0]}>
                <boxGeometry args={[28.2, 1.5, 20.2]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
            <mesh position={[14.1, 7, 0]}>
                <boxGeometry args={[0.2, 4, 12]} />
                <meshStandardMaterial color="#0d47a1" />
            </mesh>
            <mesh position={[14.2, 8, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[2.5, 2.5, 0.1, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} />
            </mesh>
            <PoliceCar position={[18, 0, 12]} />
            <PoliceCar position={[18, 0, 0]} />
            <PoliceCar position={[18, 0, -12]} />
            <FlagPole position={[-18, 0, 0]} />
        </group>
    );
}

function PoliceCar({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[2, 0.6, 4.5]} />
                <meshStandardMaterial color="#fff" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.95, -0.3]} castShadow>
                <boxGeometry args={[1.8, 0.55, 2.2]} />
                <meshStandardMaterial color="#fff" />
            </mesh>
            <mesh position={[0, 1.28, -0.3]}>
                <boxGeometry args={[1.4, 0.22, 0.5]} />
                <meshStandardMaterial color="#1565c0" emissive="#1565c0" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[0.95, 0.45, 0]}>
                <boxGeometry args={[0.02, 0.35, 4]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
            <mesh position={[-0.95, 0.45, 0]}>
                <boxGeometry args={[0.02, 0.35, 4]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
            {/* Wheels */}
            {[[0.85, 1.3], [0.85, -1.3], [-0.85, 1.3], [-0.85, -1.3]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.25, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.25, 0.25, 0.15, 16]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            ))}
        </group>
    );
}

function PemadamKebakaran({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 6, 0]} castShadow>
                <boxGeometry args={[30, 12, 22]} />
                <meshStandardMaterial color="#ffebee" roughness={0.5} />
            </mesh>
            <mesh position={[0, 11.5, 0]}>
                <boxGeometry args={[30.2, 1.5, 22.2]} />
                <meshStandardMaterial color="#c62828" />
            </mesh>
            {[-6, 6].map(z => (
                <mesh key={z} position={[-15.1, 4, z]}>
                    <boxGeometry args={[0.2, 7, 7]} />
                    <meshStandardMaterial color="#b71c1c" />
                </mesh>
            ))}
            <FireTruck position={[20, 0, -6]} />
            <FireTruck position={[20, 0, 6]} />
            {/* Training tower */}
            <mesh position={[10, 12, -8]} castShadow>
                <boxGeometry args={[6, 24, 6]} />
                <meshStandardMaterial color="#ffcdd2" />
            </mesh>
        </group>
    );
}

function FireTruck({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 1.2, 2.5]} castShadow>
                <boxGeometry args={[2.6, 2.4, 3]} />
                <meshStandardMaterial color="#c62828" metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.4, -1.5]} castShadow>
                <boxGeometry args={[2.5, 2.8, 5]} />
                <meshStandardMaterial color="#d32f2f" metalness={0.4} />
            </mesh>
            <mesh position={[0, 3.2, -1.5]} castShadow>
                <boxGeometry args={[0.8, 0.35, 5]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            <mesh position={[0, 2.5, 4]}>
                <boxGeometry args={[1.8, 0.25, 0.35]} />
                <meshStandardMaterial color="#f44336" emissive="#f44336" emissiveIntensity={0.5} />
            </mesh>
        </group>
    );
}

function Masjid({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 20);
    }, [position]);

    return (
        <group position={position}>
            <mesh position={[0, 6, 0]} castShadow>
                <boxGeometry args={[35, 12, 28]} />
                <meshStandardMaterial color="#fafafa" roughness={0.3} />
            </mesh>
            <mesh position={[0, 14, 0]} castShadow>
                <sphereGeometry args={[8, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#1b5e20" metalness={0.3} />
            </mesh>
            <mesh position={[0, 21, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
                <meshStandardMaterial color="#ffd700" metalness={0.95} />
            </mesh>
            <mesh position={[0, 23, 0]} castShadow>
                <sphereGeometry args={[0.6, 16, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.95} />
            </mesh>
            {[[-14, -12], [14, -12], [-14, 12], [14, 12]].map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, 12, 0]} castShadow>
                        <cylinderGeometry args={[1.5, 2, 24, 8]} />
                        <meshStandardMaterial color="#fafafa" />
                    </mesh>
                    <mesh position={[0, 25, 0]} castShadow>
                        <coneGeometry args={[2.5, 4, 8]} />
                        <meshStandardMaterial color="#1b5e20" />
                    </mesh>
                </group>
            ))}
            <mesh position={[17.6, 4, 0]}>
                <boxGeometry args={[0.2, 7, 6]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
        </group>
    );
}

function RumahSakit({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 10, 0]} castShadow>
                <boxGeometry args={[35, 20, 25]} />
                <meshStandardMaterial color="#fff" roughness={0.4} />
            </mesh>
            <mesh position={[17.6, 12, 0]}>
                <boxGeometry args={[0.2, 8, 2]} />
                <meshStandardMaterial color="#f44336" />
            </mesh>
            <mesh position={[17.6, 12, 0]}>
                <boxGeometry args={[0.2, 2, 8]} />
                <meshStandardMaterial color="#f44336" />
            </mesh>
            <mesh position={[17.6, 3, 0]} castShadow>
                <boxGeometry args={[6, 6, 10]} />
                <meshStandardMaterial color="#e3f2fd" />
            </mesh>
            <Ambulance position={[25, 0, 8]} />
            <Ambulance position={[25, 0, -8]} />
        </group>
    );
}

function Ambulance({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 1.1, 0]} castShadow>
                <boxGeometry args={[2.2, 2.2, 5]} />
                <meshStandardMaterial color="#fff" />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
                <boxGeometry args={[1.6, 0.25, 0.6]} />
                <meshStandardMaterial color="#f44336" emissive="#f44336" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[1.12, 1.1, 0]}>
                <boxGeometry args={[0.02, 1.5, 3]} />
                <meshStandardMaterial color="#f44336" />
            </mesh>
        </group>
    );
}

function Sekolah({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 5, 0]} castShadow>
                <boxGeometry args={[40, 10, 20]} />
                <meshStandardMaterial color="#fff8e1" roughness={0.6} />
            </mesh>
            <mesh position={[0, 10.5, 0]} castShadow>
                <boxGeometry args={[42, 1, 22]} />
                <meshStandardMaterial color="#ff8f00" />
            </mesh>
            {[-15, -5, 5, 15].map(x => (
                <mesh key={x} position={[20.1, 5, x]}>
                    <boxGeometry args={[0.1, 4, 4]} />
                    <meshStandardMaterial color="#64b5f6" transparent opacity={0.6} />
                </mesh>
            ))}
            <mesh position={[0, 0.02, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[30, 10]} />
                <meshStandardMaterial color="#ef6c00" roughness={0.9} />
            </mesh>
        </group>
    );
}

function Balaikota({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 8, 0]} castShadow>
                <boxGeometry args={[40, 16, 28]} />
                <meshStandardMaterial color="#eceff1" roughness={0.3} />
            </mesh>
            <mesh position={[0, 17, 0]} castShadow>
                <boxGeometry args={[25, 3, 18]} />
                <meshStandardMaterial color="#607d8b" />
            </mesh>
            {[-12, 12].map(x => (
                <mesh key={x} position={[20.1, 8, x]}>
                    <cylinderGeometry args={[1.2, 1.2, 14, 12]} />
                    <meshStandardMaterial color="#fafafa" />
                </mesh>
            ))}
            <mesh position={[20.1, 4, 0]}>
                <boxGeometry args={[0.2, 7, 8]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <FlagPole position={[-25, 0, 10]} />
            <FlagPole position={[-25, 0, -10]} />
        </group>
    );
}

function StadionMini({ position }) {
    return (
        <group position={position}>
            {/* Field */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[50, 35]} />
                <meshStandardMaterial color="#2e7d32" />
            </mesh>
            {/* Field lines */}
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[5, 5.2, 32]} />
                <meshStandardMaterial color="#fff" />
            </mesh>
            {/* Stands */}
            {[-20, 20].map(z => (
                <mesh key={z} position={[0, 3, z]} castShadow>
                    <boxGeometry args={[50, 6, 8]} />
                    <meshStandardMaterial color="#78909c" />
                </mesh>
            ))}
        </group>
    );
}

function FlagPole({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 6, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.18, 12, 8]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            <mesh position={[0, 11, 1.5]}>
                <boxGeometry args={[0.05, 1.5, 3]} />
                <meshStandardMaterial color="#f44336" />
            </mesh>
            <mesh position={[0, 9.5, 1.5]}>
                <boxGeometry args={[0.05, 1.5, 3]} />
                <meshStandardMaterial color="#fff" />
            </mesh>
        </group>
    );
}

function TamanBesar({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[70, 50]} />
                <meshStandardMaterial color="#66bb6a" roughness={0.9} />
            </mesh>
            {/* Pond */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[10, 32]} />
                <meshStandardMaterial color="#29b6f6" transparent opacity={0.85} />
            </mesh>
            {/* Fountain */}
            <mesh position={[0, 1.5, 0]} castShadow>
                <cylinderGeometry args={[2, 3, 3, 16]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            <mesh position={[0, 4, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.3, 2.5, 8]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            {/* Trees */}
            {[[-25, -15], [25, -15], [-25, 18], [25, 18], [-15, 0], [15, 0]].map(([x, z], i) => (
                <PohonBesar key={i} position={[x, 0, z]} />
            ))}
            {/* Benches */}
            {[[-12, -18], [12, -18], [-12, 22], [12, 22]].map(([x, z], i) => (
                <Bench key={i} position={[x, 0, z]} />
            ))}
            {/* Gazebo */}
            <Gazebo position={[28, 0, 0]} />
        </group>
    );
}

function Gazebo({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.15, 0]} castShadow>
                <cylinderGeometry args={[5, 5, 0.3, 8]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map(i => (
                <mesh key={i} position={[Math.cos(i * Math.PI / 3) * 4, 2.5, Math.sin(i * Math.PI / 3) * 4]} castShadow>
                    <cylinderGeometry args={[0.18, 0.18, 5, 8]} />
                    <meshStandardMaterial color="#efebe9" />
                </mesh>
            ))}
            <mesh position={[0, 5.5, 0]} castShadow>
                <coneGeometry args={[6, 2.5, 8]} />
                <meshStandardMaterial color="#6d4c41" />
            </mesh>
        </group>
    );
}

function Bench({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[2.5, 0.12, 0.6]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[0, 0.7, -0.25]} castShadow>
                <boxGeometry args={[2.5, 0.5, 0.1]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
        </group>
    );
}

function Mall({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 25);
    }, [position]);

    return (
        <group position={position}>
            <mesh position={[0, 12, 0]} castShadow>
                <boxGeometry args={[45, 24, 35]} />
                <meshStandardMaterial color="#eceff1" roughness={0.3} metalness={0.1} />
            </mesh>
            <mesh position={[22.6, 12, 0]}>
                <boxGeometry args={[0.2, 22, 33]} />
                <meshStandardMaterial color="#4fc3f7" transparent opacity={0.5} />
            </mesh>
            <mesh position={[22.7, 22, 0]}>
                <boxGeometry args={[0.3, 4, 20]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
            <mesh position={[22.6, 4, 0]} castShadow>
                <boxGeometry args={[6, 8, 14]} />
                <meshStandardMaterial color="#fafafa" />
            </mesh>
        </group>
    );
}

function Pasar({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 4, 0]} castShadow>
                <boxGeometry args={[35, 8, 25]} />
                <meshStandardMaterial color="#a1887f" roughness={0.9} />
            </mesh>
            <mesh position={[0, 8.5, 0]} rotation={[0, 0, 0.06]} castShadow>
                <boxGeometry args={[38, 0.6, 28]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            {[-12, -4, 4, 12].map((x, i) => (
                <group key={i} position={[x, 0, 14]}>
                    <mesh position={[0, 1.2, 0]} castShadow>
                        <boxGeometry args={[6, 2.4, 4]} />
                        <meshStandardMaterial color={['#e53935', '#43a047', '#1e88e5', '#ff9800'][i]} />
                    </mesh>
                    <mesh position={[0, 2.7, 0]} castShadow>
                        <boxGeometry args={[6.5, 0.15, 4.5]} />
                        <meshStandardMaterial color="#fff" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function SPBU({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 4.5, 0]} castShadow>
                <boxGeometry args={[22, 0.5, 16]} />
                <meshStandardMaterial color="#c62828" />
            </mesh>
            {[[-8, -6], [-8, 6], [8, -6], [8, 6]].map(([x, z], i) => (
                <mesh key={i} position={[x, 2.2, z]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 4.5, 8]} />
                    <meshStandardMaterial color="#d32f2f" />
                </mesh>
            ))}
            {[-4, 4].map(x => (
                <mesh key={x} position={[x, 1.2, 0]} castShadow>
                    <boxGeometry args={[1.5, 2.4, 1]} />
                    <meshStandardMaterial color="#fff" />
                </mesh>
            ))}
            <mesh position={[-14, 3, 0]} castShadow>
                <boxGeometry args={[8, 6, 12]} />
                <meshStandardMaterial color="#ffcdd2" />
            </mesh>
        </group>
    );
}

function BlokPerumahan({ position, rows = 2, cols = 2 }) {
    const houses = useMemo(() => {
        const h = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                h.push({ x: c * 25 - (cols - 1) * 12.5, z: r * 22 - (rows - 1) * 11, type: (r + c) % 3, key: `${r}-${c}` });
            }
        }
        return h;
    }, [rows, cols]);

    return (
        <group position={position}>
            {houses.map(h => {
                switch (h.type) {
                    case 0: return <RumahModern key={h.key} position={[h.x, 0, h.z]} />;
                    case 1: return <RumahTradisional key={h.key} position={[h.x, 0, h.z]} />;
                    default: return <RumahMewah key={h.key} position={[h.x, 0, h.z]} />;
                }
            })}
        </group>
    );
}

function RumahModern({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 3, 0]} castShadow>
                <boxGeometry args={[10, 6, 8]} />
                <meshStandardMaterial color="#eceff1" roughness={0.5} />
            </mesh>
            <mesh position={[0, 6.3, 0]} castShadow>
                <boxGeometry args={[11, 0.6, 9]} />
                <meshStandardMaterial color="#455a64" />
            </mesh>
            <mesh position={[5.05, 2.5, 0]}>
                <boxGeometry args={[0.1, 3, 1.5]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[5.05, 3.5, -2]}>
                <boxGeometry args={[0.1, 2, 2]} />
                <meshStandardMaterial color="#90caf9" transparent opacity={0.6} />
            </mesh>
            <mesh position={[5.05, 3.5, 2]}>
                <boxGeometry args={[0.1, 2, 2]} />
                <meshStandardMaterial color="#90caf9" transparent opacity={0.6} />
            </mesh>
        </group>
    );
}

function RumahTradisional({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 2.5, 0]} castShadow>
                <boxGeometry args={[9, 5, 7]} />
                <meshStandardMaterial color="#d7ccc8" roughness={0.85} />
            </mesh>
            <mesh position={[0, 5.5, 0]} rotation={[0, 0, 0.25]} castShadow>
                <boxGeometry args={[10, 0.5, 8]} />
                <meshStandardMaterial color="#c62828" />
            </mesh>
            <mesh position={[4.55, 2, 0]}>
                <boxGeometry args={[0.1, 3, 1.5]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
        </group>
    );
}

function RumahMewah({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 3, 0]} castShadow>
                <boxGeometry args={[12, 6, 10]} />
                <meshStandardMaterial color="#fafafa" roughness={0.4} />
            </mesh>
            <mesh position={[0, 7.5, 0]} castShadow>
                <boxGeometry args={[12, 3, 10]} />
                <meshStandardMaterial color="#f5f5f5" roughness={0.4} />
            </mesh>
            <mesh position={[0, 9.3, 0]} castShadow>
                <boxGeometry args={[13, 0.6, 11]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            <mesh position={[6.05, 2, -3]}>
                <boxGeometry args={[0.1, 4, 4]} />
                <meshStandardMaterial color="#616161" />
            </mesh>
            <mesh position={[6.05, 5.5, 2]}>
                <boxGeometry args={[0.1, 2.5, 3]} />
                <meshStandardMaterial color="#90caf9" transparent opacity={0.6} />
            </mesh>
        </group>
    );
}

function DeretanRuko({ position, count = 4 }) {
    return (
        <group position={position}>
            {[...Array(count)].map((_, i) => (
                <Ruko key={i} position={[(i - (count - 1) / 2) * 10, 0, 0]} color={['#ffecb3', '#e1f5fe', '#f3e5f5', '#e8f5e9', '#fff3e0'][i % 5]} />
            ))}
        </group>
    );
}

function Ruko({ position, color }) {
    return (
        <group position={position}>
            <mesh position={[0, 3, 0]} castShadow>
                <boxGeometry args={[8, 6, 7]} />
                <meshStandardMaterial color={color} roughness={0.7} />
            </mesh>
            <mesh position={[0, 7.5, 0]} castShadow>
                <boxGeometry args={[8, 3, 7]} />
                <meshStandardMaterial color="#fff" roughness={0.6} />
            </mesh>
            <mesh position={[4.05, 2.5, 0]}>
                <boxGeometry args={[0.1, 4, 5]} />
                <meshStandardMaterial color="#1a237e" transparent opacity={0.5} />
            </mesh>
        </group>
    );
}

function GedungKantor({ position, height = 20 }) {
    useEffect(() => {
        addCollision(position[0], position[2], 8);
    }, [position]);

    return (
        <group position={position}>
            <mesh position={[0, height / 2, 0]} castShadow>
                <boxGeometry args={[15, height, 12]} />
                <meshStandardMaterial color="#90a4ae" roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Windows */}
            {[...Array(Math.floor(height / 4))].map((_, i) => (
                <mesh key={i} position={[7.55, 3 + i * 4, 0]}>
                    <boxGeometry args={[0.1, 2.5, 10]} />
                    <meshStandardMaterial color="#4fc3f7" transparent opacity={0.5} />
                </mesh>
            ))}
        </group>
    );
}

function ForestAround() {
    const trees = useMemo(() => {
        const t = [];
        const positions = [
            // Edges
            [-180, -170], [-180, -100], [-180, -30], [-180, 40], [-180, 110], [-180, 180],
            [180, -170], [180, -100], [180, -30], [180, 40], [180, 110], [180, 180],
            [-170, -180], [-100, -180], [-30, -180], [40, -180], [110, -180],
            [-170, 180], [-100, 180], [-30, 180], [40, 180], [110, 180],
            // Additional scattered
            [-160, 60], [160, 60], [-160, -60], [160, -60],
            [-140, 160], [140, 160], [-140, -160], [140, -60],
        ];
        positions.forEach(([x, z], i) => t.push({ x, z, type: i % 3, key: i }));
        return t;
    }, []);

    return (
        <group>
            {trees.map(t => {
                switch (t.type) {
                    case 0: return <PohonBesar key={t.key} position={[t.x, 0, t.z]} />;
                    case 1: return <PohonPalem key={t.key} position={[t.x, 0, t.z]} />;
                    default: return <PohonPinus key={t.key} position={[t.x, 0, t.z]} />;
                }
            })}
        </group>
    );
}

function PohonBesar({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 4, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.8, 8, 8]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[0, 9, 0]} castShadow>
                <sphereGeometry args={[5, 12, 12]} />
                <meshStandardMaterial color="#2e7d32" roughness={0.8} />
            </mesh>
        </group>
    );
}

function PohonPalem({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 5, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.5, 10, 8]} />
                <meshStandardMaterial color="#6d4c41" />
            </mesh>
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 2.5, 9.5, Math.sin(i * Math.PI / 4) * 2.5]}
                    rotation={[0.6, i * Math.PI / 4, 0]} castShadow>
                    <boxGeometry args={[0.4, 0.1, 4]} />
                    <meshStandardMaterial color="#33691e" />
                </mesh>
            ))}
        </group>
    );
}

function PohonPinus({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 3, 0]} castShadow>
                <cylinderGeometry args={[0.35, 0.5, 6, 8]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            <mesh position={[0, 7, 0]} castShadow>
                <coneGeometry args={[3.5, 6, 8]} />
                <meshStandardMaterial color="#1b5e20" />
            </mesh>
            <mesh position={[0, 11, 0]} castShadow>
                <coneGeometry args={[2.5, 4, 8]} />
                <meshStandardMaterial color="#2e7d32" />
            </mesh>
        </group>
    );
}

function StreetLamps() {
    // Generate lamps along roads
    const lamps = [];
    const spacing = 40;

    // Main Roads (+/- 14 offset from center)
    for (let i = -380; i <= 380; i += spacing) {
        if (Math.abs(i) < 20) continue; // Skip center crossing
        lamps.push([-14, i], [14, i]); // Along Z axis
        lamps.push([i, -14], [i, 14]); // Along X axis
    }

    // Ring Roads (+/- 100 and +/- 300)
    [100, -100, 300, -300].forEach(offset => {
        for (let i = -380; i <= 380; i += spacing * 1.5) {
            // Avoid intersections roughly
            if (Math.abs(i) < 20 || Math.abs(i - 100) < 20 || Math.abs(i + 100) < 20 || Math.abs(i - 300) < 20 || Math.abs(i + 300) < 20) continue;

            // Horizontal Rings (at Z = offset)
            lamps.push([i, offset - 9], [i, offset + 9]);

            // Vertical Rings (at X = offset)
            lamps.push([offset - 9, i], [offset + 9, i]);
        }
    });

    return (
        <group>
            {lamps.map(([x, z], i) => <TiangLampu key={i} position={[x, 0, z]} />)}
        </group>
    );
}

function TiangLampu({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 4.5, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.2, 9, 8]} />
                <meshStandardMaterial color="#616161" />
            </mesh>
            <mesh position={[1.2, 8.8, 0]} castShadow>
                <boxGeometry args={[2.4, 0.12, 0.12]} />
                <meshStandardMaterial color="#424242" />
            </mesh>
            <mesh position={[2.2, 8.6, 0]}>
                <boxGeometry args={[0.5, 0.3, 0.3]} />
                <meshStandardMaterial color="#ffee58" emissive="#ffcc00" emissiveIntensity={0.6} />
            </mesh>
        </group>
    );
}

function Pedestrians() {
    const people = useMemo(() => {
        const p = [];
        const positions = [
            [-14, -40], [14, 40], [-40, -14], [40, 14],
            [-14, -80], [14, 80], [-80, -14], [80, 14],
            [-14, 100], [14, -100], [-100, 14], [100, -14],
            [-50, 60], [50, 60], [-50, -60], [50, -60],
        ];
        positions.forEach(([x, z], i) => p.push({ x, z, color: ['#1976d2', '#d32f2f', '#388e3c', '#7b1fa2', '#f57c00', '#00796b', '#5d4037', '#c2185b'][i % 8], key: i }));
        return p;
    }, []);

    return <group>{people.map(p => <Pedestrian key={p.key} position={[p.x, 0, p.z]} color={p.color} />)}</group>;
}

function Pedestrian({ position, color }) {
    const ref = React.useRef();
    const [speed] = React.useState(0.03 + Math.random() * 0.04);
    const [direction, setDirection] = React.useState(Math.random() > 0.5 ? 1 : -1);
    const initialZ = React.useRef(position[2]);

    const leftLeg = React.useRef();
    const rightLeg = React.useRef();
    const leftArm = React.useRef();
    const rightArm = React.useRef();

    useFrame((state) => {
        if (!ref.current) return;

        // Move
        ref.current.position.z += speed * direction;

        // Turn around
        if (Math.abs(ref.current.position.z - initialZ.current) > 10) {
            setDirection(d => -d);
            ref.current.rotation.y = direction > 0 ? Math.PI : 0;
        }

        // Animation
        const t = state.clock.elapsedTime * 15 * (speed / 0.05);
        const legAmp = 0.6;
        const armAmp = 0.5;

        if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t) * legAmp;
        if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t + Math.PI) * legAmp;
        if (leftArm.current) leftArm.current.rotation.x = Math.sin(t + Math.PI) * armAmp;
        if (rightArm.current) rightArm.current.rotation.x = Math.sin(t) * armAmp;

        // Bobbing
        ref.current.position.y = Math.abs(Math.sin(t * 2)) * 0.05;
    });

    return (
        <group position={position} ref={ref}>
            {/* Torso */}
            <mesh position={[0, 1.35, 0]} castShadow>
                <boxGeometry args={[0.4, 0.55, 0.25]} />
                <meshStandardMaterial color={color} />
            </mesh>

            {/* Head */}
            <mesh position={[0, 1.75, 0]} castShadow>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshStandardMaterial color="#ffcc80" />
            </mesh>
            <mesh position={[0, 1.75, 0.18]} castShadow>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial color="#333" />
            </mesh>

            {/* Legs */}
            <group position={[-0.12, 1.1, 0]} ref={leftLeg}>
                <mesh position={[0, -0.4, 0]} castShadow>
                    <boxGeometry args={[0.13, 0.85, 0.13]} />
                    <meshStandardMaterial color="#1f1f1f" />
                </mesh>
            </group>
            <group position={[0.12, 1.1, 0]} ref={rightLeg}>
                <mesh position={[0, -0.4, 0]} castShadow>
                    <boxGeometry args={[0.13, 0.85, 0.13]} />
                    <meshStandardMaterial color="#1f1f1f" />
                </mesh>
            </group>

            {/* Arms */}
            <group position={[-0.28, 1.55, 0]} ref={leftArm}>
                <mesh position={[0, -0.35, 0]} castShadow>
                    <boxGeometry args={[0.12, 0.7, 0.12]} />
                    <meshStandardMaterial color={color} />
                </mesh>
                <mesh position={[0, -0.7, 0]} castShadow>
                    <sphereGeometry args={[0.07, 8, 8]} />
                    <meshStandardMaterial color="#ffcc80" />
                </mesh>
            </group>
            <group position={[0.28, 1.55, 0]} ref={rightArm}>
                <mesh position={[0, -0.35, 0]} castShadow>
                    <boxGeometry args={[0.12, 0.7, 0.12]} />
                    <meshStandardMaterial color={color} />
                </mesh>
                <mesh position={[0, -0.7, 0]} castShadow>
                    <sphereGeometry args={[0.07, 8, 8]} />
                    <meshStandardMaterial color="#ffcc80" />
                </mesh>
            </group>
        </group>
    );
}

function ParkedCars() {
    const cars = useMemo(() => {
        const c = [];
        const positions = [
            [-30, 16], [30, -16], [-60, 16], [60, -16],
            [-16, 30], [16, -30], [-16, 60], [16, -60],
            [90, 50], [90, -50], [-90, 50], [-90, -50],
        ];
        positions.forEach(([x, z], i) => c.push({ x, z, color: ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#ff6d00'][i % 6], key: i }));
        return c;
    }, []);

    return <group>{cars.map(c => <ParkedCar key={c.key} position={[c.x, 0, c.z]} color={c.color} />)}</group>;
}

function ParkedCar({ position, color }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[1.8, 0.5, 4]} />
                <meshStandardMaterial color={color} metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.8, -0.2]} castShadow>
                <boxGeometry args={[1.6, 0.45, 2]} />
                <meshStandardMaterial color={color} metalness={0.4} />
            </mesh>
            {[[0.8, 1.2], [0.8, -1.2], [-0.8, 1.2], [-0.8, -1.2]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.22, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.22, 0.22, 0.12, 16]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            ))}
        </group>
    );
}

// === NEW COMPONENTS ===

function TamanKecil({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[25, 20]} />
                <meshStandardMaterial color="#66bb6a" roughness={0.9} />
            </mesh>
            {[[-8, -6], [8, -6], [-8, 7], [8, 7]].map(([x, z], i) => (
                <PohonBesar key={i} position={[x, 0, z]} />
            ))}
            <Bench position={[0, 0, -6]} />
            <Bench position={[0, 0, 6]} />
            {/* Small pond */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[4, 24]} />
                <meshStandardMaterial color="#4fc3f7" transparent opacity={0.8} />
            </mesh>
        </group>
    );
}

function Bioskop({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 8, 0]} castShadow>
                <boxGeometry args={[28, 16, 22]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
            </mesh>
            {/* Screen billboard */}
            <mesh position={[14.1, 10, 0]}>
                <boxGeometry args={[0.2, 8, 16]} />
                <meshStandardMaterial color="#4fc3f7" emissive="#4fc3f7" emissiveIntensity={0.3} />
            </mesh>
            {/* Entrance */}
            <mesh position={[14.1, 3, 0]} castShadow>
                <boxGeometry args={[2, 6, 12]} />
                <meshStandardMaterial color="#c62828" />
            </mesh>
            {/* Stars decoration */}
            {[-5, -2, 1, 4].map((z, i) => (
                <mesh key={i} position={[14.2, 14, z]}>
                    <sphereGeometry args={[0.5, 8, 8]} />
                    <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.5} />
                </mesh>
            ))}
        </group>
    );
}

function TerminalBus({ position }) {
    return (
        <group position={position}>
            {/* Main building */}
            <mesh position={[0, 4, 0]} castShadow>
                <boxGeometry args={[30, 8, 18]} />
                <meshStandardMaterial color="#78909c" roughness={0.6} />
            </mesh>
            {/* Roof */}
            <mesh position={[0, 8.5, 0]} castShadow>
                <boxGeometry args={[35, 0.5, 22]} />
                <meshStandardMaterial color="#455a64" />
            </mesh>
            {/* Platforms */}
            {[-10, 0, 10].map((x, i) => (
                <mesh key={i} position={[x, 0.15, 12]} castShadow>
                    <boxGeometry args={[8, 0.3, 6]} />
                    <meshStandardMaterial color="#9e9e9e" />
                </mesh>
            ))}
            {/* Buses */}
            <Bus position={[-10, 0, 15]} color="#ff9800" />
            <Bus position={[10, 0, 15]} color="#2196f3" />
        </group>
    );
}

function Bus({ position, color }) {
    return (
        <group position={position}>
            <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[2.8, 3, 8]} />
                <meshStandardMaterial color={color} />
            </mesh>
            {/* Windows */}
            <mesh position={[1.42, 2, 0]}>
                <boxGeometry args={[0.02, 1.5, 6]} />
                <meshStandardMaterial color="#90caf9" transparent opacity={0.7} />
            </mesh>
        </group>
    );
}

function Perpustakaan({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 5, 0]} castShadow>
                <boxGeometry args={[22, 10, 16]} />
                <meshStandardMaterial color="#fff8e1" roughness={0.6} />
            </mesh>
            <mesh position={[0, 10.5, 0]} castShadow>
                <boxGeometry args={[24, 1, 18]} />
                <meshStandardMaterial color="#6d4c41" />
            </mesh>
            {/* Columns */}
            {[-8, -4, 0, 4, 8].map((x, i) => (
                <mesh key={i} position={[11.1, 5, x]} castShadow>
                    <cylinderGeometry args={[0.5, 0.5, 10, 8]} />
                    <meshStandardMaterial color="#fafafa" />
                </mesh>
            ))}
            {/* Door */}
            <mesh position={[11.1, 3, 0]}>
                <boxGeometry args={[0.2, 5, 4]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
        </group>
    );
}

function Restoran({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 2.5, 0]} castShadow>
                <boxGeometry args={[10, 5, 8]} />
                <meshStandardMaterial color="#ffccbc" roughness={0.7} />
            </mesh>
            <mesh position={[0, 5.3, 0]} castShadow>
                <boxGeometry args={[11, 0.5, 9]} />
                <meshStandardMaterial color="#e64a19" />
            </mesh>
            {/* Tables outside */}
            {[[-3, 6], [3, 6]].map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, 0.6, 0]} castShadow>
                        <cylinderGeometry args={[1, 1, 0.1, 16]} />
                        <meshStandardMaterial color="#fff" />
                    </mesh>
                    <mesh position={[0, 0.3, 0]} castShadow>
                        <cylinderGeometry args={[0.1, 0.1, 0.6, 8]} />
                        <meshStandardMaterial color="#5d4037" />
                    </mesh>
                    {/* Umbrella */}
                    <mesh position={[0, 1.8, 0]} castShadow>
                        <coneGeometry args={[1.5, 0.6, 8]} />
                        <meshStandardMaterial color={['#e53935', '#1e88e5'][i]} />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function StreetFurniture() {
    // Trash cans and benches along sidewalks
    const items = [];
    for (let i = -350; i <= 350; i += 60) {
        if (Math.abs(i) < 30) continue;
        items.push([i, 16], [i, -16], [16, i], [-16, i]);
    }

    return (
        <group>
            {items.map(([x, z], i) => (
                <TrashCan key={i} position={[x, 0, z]} />
            ))}
            {/* Bus stops at key points */}
            <BusStop position={[-18, 0, -60]} />
            <BusStop position={[18, 0, 60]} />
            <BusStop position={[-60, 0, -18]} />
            <BusStop position={[60, 0, 18]} />
            <BusStop position={[100, 0, 50]} />
            <BusStop position={[-100, 0, -50]} />
        </group>
    );
}

function TrashCan({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.25, 1, 12]} />
                <meshStandardMaterial color="#43a047" />
            </mesh>
        </group>
    );
}

function BusStop({ position }) {
    return (
        <group position={position}>
            {/* Shelter */}
            <mesh position={[0, 2.5, 0]} castShadow>
                <boxGeometry args={[4, 0.15, 2.5]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            {/* Poles */}
            {[[-1.8, -1], [1.8, -1]].map(([x, z], i) => (
                <mesh key={i} position={[x, 1.25, z]} castShadow>
                    <cylinderGeometry args={[0.08, 0.08, 2.5, 8]} />
                    <meshStandardMaterial color="#607d8b" />
                </mesh>
            ))}
            {/* Bench */}
            <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[3, 0.1, 0.5]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
            {/* Sign */}
            <mesh position={[2.2, 2.8, 0]} castShadow>
                <boxGeometry args={[0.6, 0.8, 0.1]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
        </group>
    );
}

// === DECORATIVE COMPONENTS ===

function Billboard({ position, text = "AD" }) {
    return (
        <group position={position}>
            {/* Poles */}
            <mesh position={[-2, 4, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.25, 8, 8]} />
                <meshStandardMaterial color="#616161" />
            </mesh>
            <mesh position={[2, 4, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.25, 8, 8]} />
                <meshStandardMaterial color="#616161" />
            </mesh>
            {/* Board */}
            <mesh position={[0, 9, 0]} castShadow>
                <boxGeometry args={[8, 4, 0.3]} />
                <meshStandardMaterial color="#1a237e" />
            </mesh>
            {/* Light strip */}
            <mesh position={[0, 11.2, 0]}>
                <boxGeometry args={[8.2, 0.3, 0.4]} />
                <meshStandardMaterial color="#ffeb3b" emissive="#ffeb3b" emissiveIntensity={0.4} />
            </mesh>
            {/* Decorative lights */}
            {[-3, -1.5, 0, 1.5, 3].map((x, i) => (
                <mesh key={i} position={[x, 6.8, 0.2]}>
                    <sphereGeometry args={[0.15, 8, 8]} />
                    <meshStandardMaterial color="#ff5722" emissive="#ff5722" emissiveIntensity={0.5} />
                </mesh>
            ))}
        </group>
    );
}

function FlowerBeds() {
    const beds = [
        [-17, 30], [17, -30], [-17, -50], [17, 50],
        [-50, 17], [50, -17], [-70, 17], [70, -17],
        [-17, 70], [17, -70], [-90, 17], [90, -17],
    ];

    return (
        <group>
            {beds.map(([x, z], i) => (
                <FlowerPot key={i} position={[x, 0, z]} color={['#e91e63', '#9c27b0', '#ff5722', '#ffeb3b', '#4caf50', '#03a9f4'][i % 6]} />
            ))}
        </group>
    );
}

function FlowerPot({ position, color }) {
    return (
        <group position={position}>
            {/* Pot */}
            <mesh position={[0, 0.3, 0]} castShadow>
                <cylinderGeometry args={[0.4, 0.3, 0.6, 12]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
            {/* Soil */}
            <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.35, 0.35, 0.1, 12]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            {/* Flowers */}
            {[[0, 0], [-0.15, 0.15], [0.15, -0.12], [0.1, 0.18], [-0.12, -0.15]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.8 + i * 0.08, z]} castShadow>
                    <sphereGeometry args={[0.12, 8, 8]} />
                    <meshStandardMaterial color={color} />
                </mesh>
            ))}
            {/* Stems */}
            <mesh position={[0, 0.65, 0]} castShadow>
                <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
                <meshStandardMaterial color="#2e7d32" />
            </mesh>
        </group>
    );
}

function AirMancurKota({ position }) {
    return (
        <group position={position}>
            {/* Base pool - octagon */}
            <mesh position={[0, 0.2, 0]} castShadow>
                <cylinderGeometry args={[6, 6.5, 0.4, 8]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            {/* Water */}
            <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[5.5, 24]} />
                <meshStandardMaterial color="#29b6f6" transparent opacity={0.85} roughness={0.1} />
            </mesh>
            {/* Center pedestal */}
            <mesh position={[0, 1.5, 0]} castShadow>
                <cylinderGeometry args={[1, 1.5, 3, 8]} />
                <meshStandardMaterial color="#607d8b" />
            </mesh>
            {/* Upper bowl */}
            <mesh position={[0, 3.2, 0]} castShadow>
                <cylinderGeometry args={[2, 1.5, 0.8, 12]} />
                <meshStandardMaterial color="#78909c" />
            </mesh>
            {/* Water in bowl */}
            <mesh position={[0, 3.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.8, 16]} />
                <meshStandardMaterial color="#29b6f6" transparent opacity={0.85} />
            </mesh>
            {/* Spout */}
            <mesh position={[0, 4.2, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 1.5, 8]} />
                <meshStandardMaterial color="#9e9e9e" />
            </mesh>
            {/* Water spray effect */}
            <WaterSpray />
            {/* Decorative lights around base */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 5.8, 0.5, Math.sin(i * Math.PI / 4) * 5.8]}>
                    <sphereGeometry args={[0.2, 8, 8]} />
                    <meshStandardMaterial color="#4fc3f7" emissive="#4fc3f7" emissiveIntensity={0.4} />
                </mesh>
            ))}
        </group>
    );
}

function WaterSpray() {
    const sprayRef = React.useRef();

    React.useEffect(() => {
        let frame;
        const animate = () => {
            if (sprayRef.current) {
                sprayRef.current.rotation.y += 0.02;
            }
            frame = requestAnimationFrame(animate);
        };
        animate();
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <group ref={sprayRef} position={[0, 5, 0]}>
            {/* Water droplets simulation */}
            {[0, 1, 2, 3, 4, 5].map(i => (
                <mesh key={i} position={[Math.cos(i * Math.PI / 3) * 0.5, 0.3 + i * 0.1, Math.sin(i * Math.PI / 3) * 0.5]}>
                    <sphereGeometry args={[0.08, 6, 6]} />
                    <meshStandardMaterial color="#81d4fa" transparent opacity={0.7} />
                </mesh>
            ))}
            {/* Main spray */}
            <mesh>
                <coneGeometry args={[0.3, 1, 8]} />
                <meshStandardMaterial color="#b3e5fc" transparent opacity={0.5} />
            </mesh>
        </group>
    );
}

// === MORE DECORATIVE COMPONENTS ===

function TrafficLights() {
    // Only at major intersections
    const intersections = [
        [0, 0],
        [0, 100], [0, -100], [100, 0], [-100, 0],
        [0, 300], [0, -300], [300, 0], [-300, 0]
    ];

    return (
        <group>
            {intersections.map(([px, pz], i) => (
                <React.Fragment key={i}>
                    <TrafficLight position={[px - 16, 0, pz + 16]} phase={0} />
                    <TrafficLight position={[px + 16, 0, pz - 16]} phase={1} />
                    <TrafficLight position={[px - 16, 0, pz - 16]} phase={2} />
                    <TrafficLight position={[px + 16, 0, pz + 16]} phase={0} />
                </React.Fragment>
            ))}
        </group>
    );
}

function TrafficLight({ position, phase = 0 }) {
    const [light, setLight] = React.useState(phase);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setLight(l => (l + 1) % 3);
        }, 3000 + phase * 500);
        return () => clearInterval(interval);
    }, [phase]);

    return (
        <group position={position}>
            {/* Pole */}
            <mesh position={[0, 2.5, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.12, 5, 8]} />
                <meshStandardMaterial color="#424242" />
            </mesh>
            {/* Light box */}
            <mesh position={[0, 5.2, 0]} castShadow>
                <boxGeometry args={[0.5, 1.2, 0.3]} />
                <meshStandardMaterial color="#212121" />
            </mesh>
            {/* Red light */}
            <mesh position={[0, 5.55, 0.16]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial
                    color={light === 0 ? "#ff0000" : "#330000"}
                    emissive={light === 0 ? "#ff0000" : "#000000"}
                    emissiveIntensity={light === 0 ? 0.8 : 0}
                />
            </mesh>
            {/* Yellow light */}
            <mesh position={[0, 5.2, 0.16]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial
                    color={light === 1 ? "#ffff00" : "#333300"}
                    emissive={light === 1 ? "#ffff00" : "#000000"}
                    emissiveIntensity={light === 1 ? 0.8 : 0}
                />
            </mesh>
            {/* Green light */}
            <mesh position={[0, 4.85, 0.16]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial
                    color={light === 2 ? "#00ff00" : "#003300"}
                    emissive={light === 2 ? "#00ff00" : "#000000"}
                    emissiveIntensity={light === 2 ? 0.8 : 0}
                />
            </mesh>
        </group>
    );
}



function Monument({ position }) {
    return (
        <group position={position}>
            {/* Base */}
            <mesh position={[0, 0.5, 0]} castShadow>
                <boxGeometry args={[6, 1, 6]} />
                <meshStandardMaterial color="#e0e0e0" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[4, 1, 4]} />
                <meshStandardMaterial color="#bdbdbd" roughness={0.8} />
            </mesh>
            {/* Pedestal */}
            <mesh position={[0, 3, 0]} castShadow>
                <cylinderGeometry args={[1.5, 1.8, 2, 8]} />
                <meshStandardMaterial color="#9e9e9e" roughness={0.7} />
            </mesh>
            {/* Statue */}
            <group position={[0, 4, 0]}>
                <mesh position={[0, 1.2, 0]} castShadow>
                    <capsuleGeometry args={[0.4, 1.2, 8, 16]} />
                    <meshStandardMaterial color="#607d8b" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0, 2.5, 0]} castShadow>
                    <sphereGeometry args={[0.35, 16, 16]} />
                    <meshStandardMaterial color="#607d8b" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0.6, 1.5, 0]} rotation={[0, 0, 0.5]} castShadow>
                    <capsuleGeometry args={[0.12, 0.8, 4, 8]} />
                    <meshStandardMaterial color="#607d8b" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[-0.6, 1.5, 0]} rotation={[0, 0, -0.5]} castShadow>
                    <capsuleGeometry args={[0.12, 0.8, 4, 8]} />
                    <meshStandardMaterial color="#607d8b" metalness={0.8} roughness={0.3} />
                </mesh>
            </group>
            {/* Decorative fence */}
            {[0, 1, 2, 3].map(i => (
                <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 3.5, 0.6, Math.sin(i * Math.PI / 2) * 3.5]} castShadow>
                    <boxGeometry args={[0.1, 0.8, 3.5]} rotation={[0, i * Math.PI / 2, 0]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            ))}
        </group>
    );
}

function PhoneBooths() {
    return (
        <group>
            <PhoneBooth position={[-17, 0, 80]} />
            <PhoneBooth position={[17, 0, -80]} />
            <PhoneBooth position={[-80, 0, 17]} />
            <PhoneBooth position={[80, 0, -17]} />
        </group>
    );
}

function PhoneBooth({ position }) {
    return (
        <group position={position}>
            {/* Frame */}
            <mesh position={[0, 1.2, 0]} castShadow>
                <boxGeometry args={[1.2, 2.4, 1.2]} />
                <meshStandardMaterial color="#c62828" />
            </mesh>
            {/* Windows */}
            {[[0.61, 0], [-0.61, 0], [0, 0.61], [0, -0.61]].map(([x, z], i) => (
                <mesh key={i} position={[x, 1.4, z]}>
                    <boxGeometry args={[x ? 0.02 : 0.8, 1.6, z ? 0.02 : 0.8]} />
                    <meshStandardMaterial color="#81d4fa" transparent opacity={0.6} />
                </mesh>
            ))}
            {/* Phone inside */}
            <mesh position={[0, 1.4, -0.4]} castShadow>
                <boxGeometry args={[0.3, 0.4, 0.15]} />
                <meshStandardMaterial color="#212121" />
            </mesh>
            {/* Roof */}
            <mesh position={[0, 2.55, 0]} castShadow>
                <boxGeometry args={[1.4, 0.2, 1.4]} />
                <meshStandardMaterial color="#b71c1c" />
            </mesh>
        </group>
    );
}
// === PROFESSIONAL CITY COMPONENTS ===

function Skyscraper({ position, height, color }) {
    useEffect(() => {
        addCollision(position[0], position[2], 8);
    }, [position]);

    const windows = [];
    const floors = Math.floor(height / 1.5);

    // Generate window positions
    for (let i = 0; i < floors; i++) {
        if (i % 2 === 0) continue; // Skip every other floor for style
        windows.push(i * 1.5 + 2);
    }

    return (
        <group position={position}>
            {/* Main Tower */}
            <mesh position={[0, height / 2, 0]} castShadow>
                <boxGeometry args={[12, height, 12]} />
                <meshStandardMaterial color={color} roughness={0.2} metalness={0.6} />
            </mesh>
            {/* Windows */}
            {windows.map((y, i) => (
                <group key={i} position={[0, y, 0]}>
                    <mesh position={[0, 0, 6.1]}>
                        <boxGeometry args={[10, 1, 0.1]} />
                        <meshStandardMaterial color="#81d4fa" emissive="#81d4fa" emissiveIntensity={0.3} />
                    </mesh>
                    <mesh position={[0, 0, -6.1]}>
                        <boxGeometry args={[10, 1, 0.1]} />
                        <meshStandardMaterial color="#81d4fa" emissive="#81d4fa" emissiveIntensity={0.3} />
                    </mesh>
                    <mesh position={[6.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <boxGeometry args={[10, 1, 0.1]} />
                        <meshStandardMaterial color="#81d4fa" emissive="#81d4fa" emissiveIntensity={0.3} />
                    </mesh>
                    <mesh position={[-6.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <boxGeometry args={[10, 1, 0.1]} />
                        <meshStandardMaterial color="#81d4fa" emissive="#81d4fa" emissiveIntensity={0.3} />
                    </mesh>
                </group>
            ))}
            {/* Roof details */}
            <mesh position={[0, height + 1, 0]} castShadow>
                <boxGeometry args={[10, 2, 10]} />
                <meshStandardMaterial color="#263238" />
            </mesh>
            <mesh position={[0, height + 2.5, 0]}>
                <cylinderGeometry args={[0.5, 0.5, 3, 8]} />
                <meshStandardMaterial color="#cfd8dc" />
            </mesh>
            <mesh position={[0, height + 4, 0]}>
                <sphereGeometry args={[0.5, 8, 8]} />
                <meshStandardMaterial color="#ff1744" emissive="#ff1744" emissiveIntensity={1} />
            </mesh>
            {/* Entrance */}
            <mesh position={[0, 2, 6.2]} castShadow>
                <boxGeometry args={[4, 4, 1]} />
                <meshStandardMaterial color="#1a1a1a" />
            </mesh>
        </group>
    );
}

function Hotel({ position }) {
    useEffect(() => {
        addCollision(position[0], position[2], 12);
    }, [position]);

    return (
        <group position={position}>
            {/* Main Building */}
            <mesh position={[0, 12, 0]} castShadow>
                <boxGeometry args={[20, 24, 14]} />
                <meshStandardMaterial color="#f0f4c3" />
            </mesh>
            {/* Glass Front */}
            <mesh position={[0, 12, 7.1]}>
                <planeGeometry args={[16, 20]} />
                <meshStandardMaterial color="#42a5f5" transparent opacity={0.6} roughness={0} metalness={0.8} />
            </mesh>
            {/* Sign */}
            <mesh position={[0, 22, 7.2]}>
                <boxGeometry args={[10, 3, 0.5]} />
                <meshStandardMaterial color="#1a237e" />
            </mesh>
            {/* Entrance Canopy */}
            <mesh position={[0, 3, 9]} castShadow>
                <boxGeometry args={[8, 0.5, 6]} />
                <meshStandardMaterial color="#1a237e" />
            </mesh>
            <mesh position={[3.5, 1.5, 11.5]} castShadow>
                <cylinderGeometry args={[0.2, 0.2, 3, 8]} />
                <meshStandardMaterial color="#gold" />
            </mesh>
            <mesh position={[-3.5, 1.5, 11.5]} castShadow>
                <cylinderGeometry args={[0.2, 0.2, 3, 8]} />
                <meshStandardMaterial color="#gold" />
            </mesh>
        </group>
    );
}

function WaterTower({ position }) {
    return (
        <group position={position}>
            {/* Legs */}
            {[[-3, -3], [3, -3], [3, 3], [-3, 3]].map(([x, z], i) => (
                <mesh key={i} position={[x, 10, z]} rotation={[i % 2 ? 0.1 : -0.1, 0, i < 2 ? 0.1 : -0.1]} castShadow>
                    <cylinderGeometry args={[0.3, 0.5, 20, 8]} />
                    <meshStandardMaterial color="#5d4037" />
                </mesh>
            ))}
            {/* Cross bracing */}
            <mesh position={[0, 10, 0]} castShadow>
                <cylinderGeometry args={[2.5, 3.5, 1, 4]} />
                <meshStandardMaterial color="#6d4c41" />
            </mesh>
            {/* Tank */}
            <mesh position={[0, 22, 0]} castShadow>
                <cylinderGeometry args={[5, 4, 8, 16]} />
                <meshStandardMaterial color="#bcaaa4" />
            </mesh>
            <mesh position={[0, 26, 0]} castShadow>
                <coneGeometry args={[5.5, 3, 16]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
        </group>
    );
}

function RadioTower({ position }) {
    return (
        <group position={position}>
            {/* Base structure */}
            <mesh position={[0, 15, 0]} castShadow>
                <coneGeometry args={[4, 30, 4, 1, true]} />
                <meshStandardMaterial color="#d32f2f" wireframe />
            </mesh>
            {/* Antenna */}
            <mesh position={[0, 35, 0]}>
                <cylinderGeometry args={[0.1, 0.5, 10]} />
                <meshStandardMaterial color="#b71c1c" />
            </mesh>
            {/* Lights */}
            {[10, 20, 30, 40].map((y, i) => (
                <mesh key={i} position={[0, y, 0]}>
                    <sphereGeometry args={[0.4, 8, 8]} />
                    <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
                </mesh>
            ))}
        </group>
    );
}

function Playground({ position }) {
    return (
        <group position={position}>
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[15, 32]} />
                <meshStandardMaterial color="#e6ee9c" />
            </mesh>
            {/* Swing Set */}
            <group position={[-5, 0, -5]}>
                <mesh position={[0, 2.5, 0]}>
                    <boxGeometry args={[6, 0.2, 0.2]} />
                    <meshStandardMaterial color="#5d4037" />
                </mesh>
                <mesh position={[-2.8, 1.25, 0]} rotation={[0, 0, 0.2]}>
                    <cylinderGeometry args={[0.1, 0.1, 2.5]} />
                    <meshStandardMaterial color="#795548" />
                </mesh>
                <mesh position={[2.8, 1.25, 0]} rotation={[0, 0, -0.2]}>
                    <cylinderGeometry args={[0.1, 0.1, 2.5]} />
                    <meshStandardMaterial color="#795548" />
                </mesh>
            </group>
            {/* Slide */}
            <group position={[5, 0, 5]}>
                <mesh position={[0, 1.5, 0]}>
                    <boxGeometry args={[1, 3, 1]} />
                    <meshStandardMaterial color="#fdd835" />
                </mesh>
                <mesh position={[1.5, 1, 0]} rotation={[0, 0, -0.8]}>
                    <boxGeometry args={[3, 0.5, 1]} />
                    <meshStandardMaterial color="#f44336" />
                </mesh>
            </group>
        </group>
    );
}

function WelcomeArch({ position }) {
    return (
        <group position={position}>
            {/* Pillars */}
            <mesh position={[-8, 4, 0]} castShadow>
                <boxGeometry args={[2, 8, 2]} />
                <meshStandardMaterial color="#f5f5f5" />
            </mesh>
            <mesh position={[8, 4, 0]} castShadow>
                <boxGeometry args={[2, 8, 2]} />
                <meshStandardMaterial color="#f5f5f5" />
            </mesh>
            {/* Arch */}
            <mesh position={[0, 7, 0]} castShadow>
                <boxGeometry args={[18, 2, 2]} />
                <meshStandardMaterial color="#f5f5f5" />
            </mesh>
            {/* Text placeholder */}
            <mesh position={[0, 7, 1.1]}>
                <planeGeometry args={[14, 1.5]} />
                <meshStandardMaterial color="#2196f3" />
            </mesh>
            {/* Decorative tops */}
            <mesh position={[-8, 8.5, 0]}>
                <sphereGeometry args={[1.2, 16, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} />
            </mesh>
            <mesh position={[8, 8.5, 0]}>
                <sphereGeometry args={[1.2, 16, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} />
            </mesh>
        </group>
    );
}




function FlyingAirplane() {
    const ref = React.useRef();

    useFrame((state) => {
        if (ref.current) {
            const t = state.clock.elapsedTime * 0.15;
            ref.current.position.x = Math.sin(t) * 250;
            ref.current.position.z = Math.cos(t) * 250;
            ref.current.position.y = 80 + Math.sin(t * 3) * 5;
            ref.current.rotation.y = t + Math.PI; // Face forward
            // Bank turn
            ref.current.rotation.z = 0.2;
        }
    });

    return (
        <group ref={ref}>
            {/* Fuselage */}
            <mesh castShadow>
                <capsuleGeometry args={[1.5, 12, 4, 16]} rotation={[Math.PI / 2, 0, 0]} />
                <meshStandardMaterial color="#ffffff" metalness={0.4} />
            </mesh>
            {/* Wings */}
            <mesh position={[0, 0, 2]}>
                <boxGeometry args={[18, 0.5, 3]} />
                <meshStandardMaterial color="#1e88e5" />
            </mesh>
            {/* Tail */}
            <mesh position={[0, 1.5, -5]}>
                <boxGeometry args={[6, 0.5, 2]} />
                <meshStandardMaterial color="#1e88e5" />
            </mesh>
            <mesh position={[0, 2.5, -5]}>
                <boxGeometry args={[0.5, 3, 2]} />
                <meshStandardMaterial color="#1565c0" />
            </mesh>
            {/* Engines */}
            <mesh position={[4, -1, 3]}>
                <cylinderGeometry args={[0.8, 0.8, 2.5]} rotation={[Math.PI / 2, 0, 0]} />
                <meshStandardMaterial color="#90a4ae" />
            </mesh>
            <mesh position={[-4, -1, 3]}>
                <cylinderGeometry args={[0.8, 0.8, 2.5]} rotation={[Math.PI / 2, 0, 0]} />
                <meshStandardMaterial color="#90a4ae" />
            </mesh>
            {/* Lights */}
            <mesh position={[8.8, 0, 3]}>
                <sphereGeometry args={[0.3]} />
                <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={2} />
            </mesh>
            <mesh position={[-8.8, 0, 3]}>
                <sphereGeometry args={[0.3]} />
                <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
            </mesh>
        </group>
    );
}
