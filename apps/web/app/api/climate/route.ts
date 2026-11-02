import { NextRequest, NextResponse } from 'next/server';

interface ClimateResponse {
    city: string;
    country: string;
    location: string;
    temp: string;
    humidity: string;
    zone: string;
    rawTemp: number;
    rawHumidity: number;
    skinGuidance: string;
}

// Fallback coordinate mappings for common timezones
const TIMEZONE_COORDS: Record<string, { city: string; country: string; lat: number; lon: number }> = {
    'Africa/Lagos': { city: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792 },
    'Africa/Accra': { city: 'Accra', country: 'Ghana', lat: 5.6037, lon: -0.187 },
    'Africa/Nairobi': { city: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219 },
    'Africa/Johannesburg': { city: 'Johannesburg', country: 'South Africa', lat: -26.2041, lon: 28.0473 },
    'Africa/Cairo': { city: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357 },
    'Africa/Casablanca': { city: 'Casablanca', country: 'Morocco', lat: 33.5731, lon: -7.5898 },
    'Africa/Kigali': { city: 'Kigali', country: 'Rwanda', lat: -1.9441, lon: 30.0619 },
    'Africa/Addis_Ababa': { city: 'Addis Ababa', country: 'Ethiopia', lat: 9.03, lon: 38.74 },
    'Africa/Douala': { city: 'Douala', country: 'Cameroon', lat: 4.0511, lon: 9.7679 },
    'Africa/Dakar': { city: 'Dakar', country: 'Senegal', lat: 14.7167, lon: -17.4677 },
    'Europe/London': { city: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
    'America/New_York': { city: 'New York', country: 'United States', lat: 40.7128, lon: -74.006 },
};

function computeClimateZone(temp: number, humidity: number): { zone: string; guidance: string } {
    let zone = 'Sub-Humid Balanced';
    let guidance = 'Balanced air keeps your skin barrier stable. Focus on gentle hydration and everyday sun protection.';

    if (humidity >= 75) {
        zone = temp >= 28 ? 'Humid Coastal Tropical' : 'High Humidity Temperate';
        guidance =
            'Warm, humid air increases sweat and sebum oxidation. Featherlight water-gel hydration keeps skin breathable without clogging pores.';
    } else if (humidity >= 55) {
        zone = temp >= 28 ? 'Warm Sub-Humid' : 'Mild Sub-Humid';
        guidance =
            'Mild humidity supports surface moisture. A lightweight hyaluronic or niacinamide serum locks in hydration with minimal weight.';
    } else if (humidity >= 35) {
        zone = temp >= 30 ? 'Dry Semi-Arid Heat' : 'Moderate Semi-Arid';
        guidance =
            'Moderate dry air pulls moisture from surface layers. Layer a gentle hydrating toner followed by a barrier-repair moisturizer.';
    } else {
        zone = temp >= 28 ? 'Arid Harmattan Dust & Heat' : 'Dry Harmattan Continental';
        guidance =
            'Dry Harmattan air speeds up transepidermal water loss. Rich ceramides, squalane, and nourishing barrier creams are vital to prevent dullness and ashiness.';
    }

    return { zone, guidance };
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        let lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : null;
        let lon = searchParams.get('lon') ? parseFloat(searchParams.get('lon')!) : null;
        let city = searchParams.get('city') || '';
        let country = searchParams.get('country') || '';
        const tz = searchParams.get('tz') || '';

        // If coordinates not provided directly by client, resolve via IP or Timezone
        if (lat === null || lon === null || isNaN(lat) || isNaN(lon)) {
            let ipResolved = false;

            // 1. Try IP geolocation service
            try {
                // If forwarded IP exists, validate strictly against IPv4/IPv6 regex to prevent SSRF
                const forwarded = req.headers.get('x-forwarded-for');
                const rawIp = forwarded ? forwarded.split(',')[0].trim() : '';
                const IPV4_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
                const IPV6_REGEX = /^[0-9a-fA-F:]{2,39}$/;
                const clientIp = (IPV4_REGEX.test(rawIp) || IPV6_REGEX.test(rawIp)) ? rawIp : '';

                const isLocal = !clientIp || clientIp === '::1' || clientIp.startsWith('127.') || clientIp.startsWith('192.168.') || clientIp.startsWith('10.');

                const ipUrl = isLocal ? 'http://ip-api.com/json' : `http://ip-api.com/json/${encodeURIComponent(clientIp)}`;
                const ipRes = await fetch(ipUrl, { signal: AbortSignal.timeout(3000) });

                if (ipRes.ok) {
                    const ipData = await ipRes.json();
                    if (ipData && ipData.status === 'success' && ipData.lat && ipData.lon) {
                        lat = ipData.lat;
                        lon = ipData.lon;
                        city = ipData.city || city;
                        country = ipData.country || country;
                        ipResolved = true;
                    }
                }
            } catch {
                // Ignore IP lookup failure and fallback to timezone
            }

            // 2. Fallback to timezone coordinates if IP lookup didn't resolve
            if (!ipResolved && tz && TIMEZONE_COORDS[tz]) {
                const tzData = TIMEZONE_COORDS[tz];
                lat = tzData.lat;
                lon = tzData.lon;
                city = tzData.city;
                country = tzData.country;
            }

            // 3. Final default fallback: Lagos, Nigeria (West Africa hub)
            if (lat === null || lon === null) {
                lat = 6.5244;
                lon = 3.3792;
                city = city || 'Lagos';
                country = country || 'Nigeria';
            }
        }

        // Call Open-Meteo for real-time weather metrics
        const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`;
        const weatherRes = await fetch(meteoUrl, {
            headers: { 'User-Agent': 'SHYNNE-Skincare-Diagnostic/1.0' },
            signal: AbortSignal.timeout(4000),
        });

        let tempVal = 28;
        let humidityVal = 75;

        if (weatherRes.ok) {
            const weatherData = await weatherRes.json();
            if (weatherData?.current) {
                tempVal = Math.round(weatherData.current.temperature_2m);
                humidityVal = Math.round(weatherData.current.relative_humidity_2m);
            }
        }

        const { zone, guidance } = computeClimateZone(tempVal, humidityVal);
        const locationName = city && country ? `${city}, ${country}` : city || country || 'West Africa';

        const result: ClimateResponse = {
            city: city || 'Local Zone',
            country: country || '',
            location: locationName,
            temp: `${tempVal}°C`,
            humidity: `${humidityVal}%`,
            zone,
            rawTemp: tempVal,
            rawHumidity: humidityVal,
            skinGuidance: guidance,
        };

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (err: unknown) {
        console.error('Climate detection error:', err);
        return NextResponse.json({
            success: true,
            data: {
                city: 'Lagos',
                country: 'Nigeria',
                location: 'Lagos, Nigeria',
                temp: '29°C',
                humidity: '78%',
                zone: 'Humid Coastal Tropical',
                rawTemp: 29,
                rawHumidity: 78,
                skinGuidance:
                    'Warm, humid air increases sweat and oil build-up. Lightweight water-gel hydration keeps skin breathable and balanced.',
            },
        });
    }
}
