import { gzipSync, strToU8 } from "fflate";
import { describe, expect, test } from "vitest";
import { convertImportEntries, haversineDistance, mapActivityType, scanImportEntries } from "../src/index.js";

function entryFromJson(path: string, data: unknown) {
  return {
    path,
    data: strToU8(JSON.stringify(data)),
  };
}

function handleFromJson(path: string, data: unknown) {
  const bytes = strToU8(JSON.stringify(data));
  return {
    path,
    size: bytes.byteLength,
    readData: async () => bytes,
  };
}

function decodeBQDCPath(blob: Uint8Array): Array<[number, number]> {
  const view = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== 0x42514443) {
    throw new Error(`Invalid BQDC magic: ${magic.toString(16)}`);
  }
  const quantCm = view.getUint16(6, true);
  const count = view.getUint32(8, true);
  const originLon = Number(view.getBigInt64(12, true));
  const originLat = Number(view.getBigInt64(20, true));
  const precisionMeters = quantCm / 100;
  const factor = 1e7 / precisionMeters;

  const coords: Array<[number, number]> = [[originLon / factor, originLat / factor]];
  let prevLon = originLon;
  let prevLat = originLat;
  let offset = 28;

  const readVarint = (): number => {
    let shift = 0;
    let value = 0;
    while (offset < blob.length) {
      const byte = blob[offset++]!;
      value |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) {
        break;
      }
      shift += 7;
    }
    return (value >>> 1) ^ -(value & 1);
  };

  for (let index = 1; index < count; index += 1) {
    const dLon = readVarint();
    const dLat = readVarint();
    prevLon += dLon;
    prevLat += dLat;
    coords.push([prevLon / factor, prevLat / factor]);
  }
  return coords;
}

function assertCleanIntegrity(integrity: {
  duplicateStartCount: number;
  overlapCount: number;
  adjacentSameKindCount: number;
  openEventCount: number;
  openEventNotLastCount: number;
  nonPositiveDurationCount: number;
}) {
  expect(integrity.duplicateStartCount).toBe(0);
  expect(integrity.overlapCount).toBe(0);
  expect(integrity.adjacentSameKindCount).toBe(0);
  expect(integrity.openEventCount).toBe(0);
  expect(integrity.openEventNotLastCount).toBe(0);
  expect(integrity.nonPositiveDurationCount).toBe(0);
}

describe("Google Maps Timeline conversion", () => {
  test("converts Google Takeout Semantic Location History and ignores childVisits overlaps", async () => {
    const semanticPayload = {
      timelineObjects: [
        {
          placeVisit: {
            location: {
              latitudeE7: 377749295,
              longitudeE7: -1224194155,
              placeId: "ChIJIQBpAG2ahYAR_home",
              name: "My Apartment",
              address: "100 Market St, San Francisco, CA",
              semanticType: "TYPE_HOME",
            },
            duration: {
              startTimestamp: "2024-05-01T08:00:00-07:00",
              endTimestamp: "2024-05-01T09:00:00-07:00",
            },
            childVisits: [
              {
                location: {
                  latitudeE7: 377749999,
                  longitudeE7: -1224194999,
                  placeId: "ChIJchild_overlap",
                  name: "Nested Coffee Counter",
                },
                duration: {
                  startTimestamp: "2024-05-01T08:15:00-07:00",
                  endTimestamp: "2024-05-01T08:45:00-07:00",
                },
              },
            ],
          },
        },
        {
          activitySegment: {
            startLocation: { latitudeE7: 377749295, longitudeE7: -1224194155 },
            endLocation: { latitudeE7: 377897000, longitudeE7: -1224014000 },
            duration: {
              startTimestampMs: String(Date.parse("2024-05-01T09:00:00-07:00")),
              endTimestampMs: String(Date.parse("2024-05-01T09:20:00-07:00")),
            },
            distance: 2350,
            activityType: "IN_PASSENGER_VEHICLE",
            waypointPath: {
              waypoints: [
                { latE7: 377749295, lngE7: -1224194155 },
                { latE7: 377820000, lngE7: -1224100000 },
                { latE7: 377897000, lngE7: -1224014000 },
              ],
            },
            simplifiedRawPath: {
              points: [
                {
                  latE7: 377749295,
                  lngE7: -1224194155,
                  timestamp: "2024-05-01T16:00:00Z",
                  accuracyMeters: 6,
                },
                {
                  latE7: 377815000,
                  lngE7: -1224105000,
                  timestamp: "2024-05-01T16:10:00Z",
                  accuracyMeters: 5,
                },
                {
                  latE7: 377897000,
                  lngE7: -1224014000,
                  timestamp: "2024-05-01T16:20:00Z",
                  accuracyMeters: 7,
                },
              ],
            },
          },
        },
        {
          activitySegment: {
            startLocation: { latitudeE7: 377897000, longitudeE7: -1224014000 },
            endLocation: { latitudeE7: 377897000, longitudeE7: -1224014000 },
            duration: {
              startTimestamp: "2024-05-01T09:20:00-07:00",
              endTimestamp: "2024-05-01T10:00:00-07:00",
            },
            activityType: "STILL",
          },
        },
      ],
    };

    const result = await convertImportEntries([
      entryFromJson("Takeout/Location History/Semantic Location History/2024/2024_MAY.json", semanticPayload),
    ]);

    expect(result.report.sourceTypes).toEqual(["google-takeout-semantic"]);
    assertCleanIntegrity(result.report.timelineIntegrity);
    expect(result.rows.stays).toHaveLength(2);
    expect(result.rows.stays[0]?.type).toBe("anchor");
    expect(result.rows.stays[0]?.tz_offset_s).toBe(-25200);
    expect(result.rows.pois).toHaveLength(1);
    expect(result.rows.pois[0]?.name).toBe("My Apartment");
    expect(result.rows.pois[0]?.provider).toBe("google");
    expect(result.rows.moves).toHaveLength(1);
    expect(result.rows.moves[0]?.mode).toBe("car");
    expect(result.rows.route_paths).toHaveLength(1);
    expect(result.rows.route_paths[0]?.sample_count).toBe(3);

    const decoded = decodeBQDCPath(result.rows.route_paths[0]!.path_blob);
    expect(decoded).toHaveLength(3);
    const errMeters = haversineDistance(37.7815, -122.4105, decoded[1]![1], decoded[1]![0]);
    expect(errMeters).toBeLessThan(0.2);
  });

  test("converts Android Timeline.json with degree strings, timelinePath, and rawSignals", async () => {
    const androidPayload = {
      userLocationProfile: {
        frequentPlaces: [{ placeId: "ChIJhome", label: "HOME" }],
      },
      semanticSegments: [
        {
          startTime: "2024-07-10T08:00:00.000+02:00",
          endTime: "2024-07-10T09:00:00.000+02:00",
          startTimeTimezoneUtcOffsetMinutes: 120,
          endTimeTimezoneUtcOffsetMinutes: 120,
          visit: {
            hierarchyLevel: 0,
            probability: 0.94,
            topCandidate: {
              placeId: "ChIJAmsHome",
              semanticType: "INFERRED_HOME",
              placeLocation: { latLng: "52.3413°, 4.8730°" },
            },
          },
        },
        {
          startTime: "2024-07-10T08:15:00.000+02:00",
          endTime: "2024-07-10T08:30:00.000+02:00",
          visit: {
            hierarchyLevel: 1,
            topCandidate: {
              placeId: "ChIJSubVisit",
              placeLocation: { latLng: "52.3414°, 4.8731°" },
            },
          },
        },
        {
          startTime: "2024-07-10T09:00:00.000+02:00",
          endTime: "2024-07-10T09:30:00.000+02:00",
          startTimeTimezoneUtcOffsetMinutes: 120,
          endTimeTimezoneUtcOffsetMinutes: 120,
          activity: {
            start: { latLng: "52.3413°, 4.8730°" },
            end: { latLng: "52.3702°, 4.8952°" },
            distanceMeters: 4200,
            topCandidate: { type: "IN_TRAM", probability: 0.88 },
          },
        },
        {
          startTime: "2024-07-10T09:00:00.000+02:00",
          endTime: "2024-07-10T11:00:00.000+02:00",
          timelinePath: [
            { point: "52.3413°, 4.8730°", time: "2024-07-10T09:00:00.000+02:00" },
            { point: "52.3560°, 4.8840°", time: "2024-07-10T09:15:00.000+02:00" },
            { point: "52.3702°, 4.8952°", time: "2024-07-10T09:30:00.000+02:00" },
          ],
        },
        {
          startTime: "2024-07-10T00:00:00.000+02:00",
          endTime: "2024-07-11T00:00:00.000+02:00",
          timelineMemory: { trip: { destinations: [{ identifier: { placeId: "ChIJ" } }] } },
        },
      ],
      rawSignals: [
        {
          position: {
            LatLng: "52.3413°, 4.8730°",
            accuracyMeters: 12,
            altitudeMeters: 4,
            speedMetersPerSecond: 0,
            timestamp: "2024-07-10T08:05:00.000+02:00",
          },
        },
        { wifiScan: { deliveryTime: "2024-07-10T08:06:00.000+02:00", devicesRecords: [] } },
      ],
    };

    const result = await convertImportEntries([entryFromJson("custom-renamed-android.json", androidPayload)]);
    expect(result.report.sourceTypes).toEqual(["google-android-timeline"]);
    assertCleanIntegrity(result.report.timelineIntegrity);
    expect(result.rows.stays).toHaveLength(1);
    expect(result.rows.stays[0]?.type).toBe("anchor");
    expect(result.rows.stays[0]?.tz_offset_s).toBe(7200);
    expect(result.rows.moves).toHaveLength(1);
    expect(result.rows.moves[0]?.mode).toBe("tram");
    expect(result.rows.moves[0]?.distance_m).toBe(4200);
    expect(result.rows.route_paths).toHaveLength(1);
    expect(result.rows.route_paths[0]?.sample_count).toBe(3);
  });

  test("converts iOS location-history.json bare array with geo: URIs, string metrics, and UTC timelinePath alignment", async () => {
    const iosPayload = [
      {
        startTime: "2024-08-15T10:00:00.000+09:00",
        endTime: "2024-08-15T12:00:00.000+09:00",
        visit: {
          hierarchyLevel: "0",
          probability: "0.950000",
          topCandidate: {
            placeID: "ChIJTokyoSta",
            semanticType: "Unknown",
            placeLocation: "geo:35.681236,139.767125",
          },
        },
      },
      {
        startTime: "2024-08-15T12:00:00.000+09:00",
        endTime: "2024-08-15T14:30:00.000+09:00",
        activity: {
          start: "geo:35.681236,139.767125",
          end: "geo:34.985849,135.758767",
          distanceMeters: "515000.000000",
          topCandidate: {
            type: "in train",
            probability: "0.980000",
          },
        },
      },
      {
        startTime: "2024-08-15T03:00:00.000Z",
        endTime: "2024-08-15T05:00:00.000Z",
        timelinePath: [
          { point: "geo:35.681236,139.767125", durationMinutesOffsetFromStartTime: "0" },
          { point: "geo:35.170915,136.881537", durationMinutesOffsetFromStartTime: "100" },
          { point: "geo:34.985849,135.758767", durationMinutesOffsetFromStartTime: "150" },
        ],
      },
    ];

    const gz = gzipSync(strToU8(JSON.stringify(iosPayload)));
    const result = await convertImportEntries([{ path: "renamed-export.json.gz", data: gz }]);

    expect(result.report.sourceTypes).toEqual(["google-ios-timeline"]);
    assertCleanIntegrity(result.report.timelineIntegrity);
    expect(result.rows.stays).toHaveLength(1);
    expect(result.rows.stays[0]?.tz_offset_s).toBe(32400);
    expect(result.rows.moves).toHaveLength(1);
    expect(result.rows.moves[0]?.mode).toBe("train");
    expect(result.rows.moves[0]?.distance_m).toBe(515000);
    expect(result.rows.moves[0]?.tz_offset_s).toBe(32400);
    expect(result.rows.route_paths).toHaveLength(1);
    expect(result.rows.route_paths[0]?.sample_count).toBe(3);
  });

  test("combines Takeout Records.json + Semantic Location History without duplicates and reconstructs uncovered days", async () => {
    const semanticMay = {
      timelineObjects: [
        {
          activitySegment: {
            startLocation: { latitudeE7: 377749295, longitudeE7: -1224194155 },
            endLocation: { latitudeE7: 377897000, longitudeE7: -1224014000 },
            duration: {
              startTimestamp: "2024-05-10T10:00:00Z",
              endTimestamp: "2024-05-10T10:20:00Z",
            },
            distance: 2400,
            activityType: "WALKING",
          },
        },
      ],
    };

    const recordsPayload = {
      locations: [
        { latitudeE7: 0, longitudeE7: 0, timestamp: "2024-05-10T09:59:00Z" },
        { latitudeE7: 999999999, longitudeE7: -1224194155, timestamp: "2024-05-10T09:59:30Z" },
        // Inside semantic move -> enriches route_path without creating duplicate move
        { latitudeE7: 377749295, longitudeE7: -1224194155, accuracy: 8, timestamp: "2024-05-10T10:00:00Z" },
        { latitudeE7: 377820000, longitudeE7: -1224100000, accuracy: 8, timestamp: "2024-05-10T10:10:00Z" },
        { latitudeE7: 377897000, longitudeE7: -1224014000, accuracy: 8, timestamp: "2024-05-10T10:20:00Z" },
        // Uncovered next day -> reconstructs Stay -> Move -> Stay
        { latitudeE7: 377749295, longitudeE7: -1224194155, timestampMs: String(Date.parse("2024-05-11T08:00:00Z")), activity: [{ activity: [{ type: "STILL", confidence: 90 }] }] },
        { latitudeE7: 377749310, longitudeE7: -1224194140, timestampMs: String(Date.parse("2024-05-11T08:10:00Z")), activity: [{ activity: [{ type: "STILL", confidence: 90 }] }] },
        { latitudeE7: 377800000, longitudeE7: -1224150000, timestampMs: String(Date.parse("2024-05-11T08:15:00Z")), velocity: 1.5, activity: [{ activity: [{ type: "WALKING", confidence: 90 }] }] },
        { latitudeE7: 377897000, longitudeE7: -1224014000, timestampMs: String(Date.parse("2024-05-11T08:25:00Z")), activity: [{ activity: [{ type: "STILL", confidence: 90 }] }] },
        { latitudeE7: 377897010, longitudeE7: -1224014010, timestampMs: String(Date.parse("2024-05-11T08:35:00Z")), activity: [{ activity: [{ type: "STILL", confidence: 90 }] }] },
      ],
    };

    const scan = await scanImportEntries([
      handleFromJson("Takeout/Location History/Semantic Location History/2024/2024_MAY.json", semanticMay),
      handleFromJson("Takeout/Location History/Records.json", recordsPayload),
    ]);
    expect(scan.sourceTypes).toEqual(["google-takeout-records", "google-takeout-semantic"]);
    expect(scan.supportedFileCount).toBe(2);

    const result = await convertImportEntries([
      entryFromJson("Takeout/Location History/Semantic Location History/2024/2024_MAY.json", semanticMay),
      entryFromJson("Takeout/Location History/Records.json", recordsPayload),
    ]);

    assertCleanIntegrity(result.report.timelineIntegrity);
    expect(result.rows.moves.length).toBeGreaterThanOrEqual(2);
    expect(result.rows.route_paths[0]?.sample_count).toBeGreaterThanOrEqual(3);
    expect(result.rows.stays.length).toBe(2);
    expect(result.rows.raw_gps.length).toBe(8);
  });

  test("preserves cross-timezone flight endpoints and covers all 15 MoveModes", async () => {
    const modePairs: Array<[string, string]> = [
      ["WALKING", "walk"],
      ["RUNNING", "run"],
      ["ON_BICYCLE", "bicycle"],
      ["IN_PASSENGER_VEHICLE", "car"],
      ["IN_TAXI", "taxi"],
      ["IN_BUS", "bus"],
      ["IN_TRAIN", "train"],
      ["IN_SUBWAY", "metro"],
      ["IN_TRAM", "tram"],
      ["IN_TRANSIT", "transit"],
      ["e_scooter", "eScooter"],
      ["MOTORCYCLING", "motorcycle"],
      ["BOATING", "boat"],
      ["IN_FERRY", "ferry"],
      ["FLYING", "airplane"],
      ["SKIING", "other"],
    ];
    for (const [googleType, expectedMode] of modePairs) {
      expect(mapActivityType(googleType)).toBe(expectedMode);
    }

    const segments = [
      {
        startTime: "2024-09-01T17:00:00+09:00",
        endTime: "2024-09-02T03:00:00-07:00",
        activity: {
          start: "geo:35.549393,139.779839",
          end: "geo:37.621313,-122.378955",
          distanceMeters: "8280000",
          topCandidate: { type: "flying" },
        },
      },
      // Invalid zero-duration & missing-endTime edge cases must not crash
      {
        startTime: "2024-09-02T04:00:00-07:00",
        endTime: "2024-09-02T04:00:00-07:00",
        visit: { hierarchyLevel: "0", topCandidate: { placeLocation: "geo:37.7749,-122.4194" } },
      },
      {
        startTime: "2024-09-02T05:00:00-07:00",
        visit: { hierarchyLevel: "0", topCandidate: { placeLocation: "geo:37.7749,-122.4194" } },
      },
    ];

    const result = await convertImportEntries([entryFromJson("location-history.json", segments)]);
    assertCleanIntegrity(result.report.timelineIntegrity);
    expect(result.rows.moves).toHaveLength(1);
    expect(result.rows.moves[0]?.mode).toBe("airplane");
    expect(result.rows.moves[0]?.tz_offset_s).toBe(32400);
    expect(result.rows.moves[0]?.end_tz_offset_s).toBe(-25200);
    expect(result.rows.stays).toHaveLength(0);
  });

  test("handles backfilled waypointPath travelMode, standalone hierarchyLevel=1 visits, and quiet stationary timelinePath dwell", async () => {
    const backfilledSemantic = {
      timelineObjects: [
        {
          activitySegment: {
            startLocation: {},
            endLocation: {},
            duration: {
              startTimestamp: "2024-04-01T08:00:00Z",
              endTimestamp: "2024-04-01T08:15:00Z",
            },
            activities: [{ activityType: "WALKING", probability: 0.0 }],
            waypointPath: {
              waypoints: [
                { latE7: 533407440, lngE7: 837026901 },
                { latE7: 533410301, lngE7: 837051010 },
              ],
              distanceMeters: 209.65,
              travelMode: "WALK",
            },
          },
        },
      ],
    };

    const standaloneHierarchyIos = [
      {
        startTime: "2025-07-07T15:00:25-04:00",
        endTime: "2025-07-07T15:18:00-04:00",
        visit: {
          hierarchyLevel: "1",
          topCandidate: {
            placeID: "ChIJMacys",
            name: "Macy's",
            placeLocation: "geo:40.754738,-73.983793",
          },
        },
      },
      {
        startTime: "2025-07-07T20:00:00Z",
        endTime: "2025-07-07T23:00:00Z",
        timelinePath: [
          { point: "geo:40.758895,-73.985131", durationMinutesOffsetFromStartTime: "0" },
          { point: "geo:40.754738,-73.983793", durationMinutesOffsetFromStartTime: "10" },
          { point: "geo:40.754738,-73.983793", durationMinutesOffsetFromStartTime: "108" },
          { point: "geo:40.734810,-73.991240", durationMinutesOffsetFromStartTime: "120" },
        ],
      },
    ];

    const res1 = await convertImportEntries([entryFromJson("backfilled.json", backfilledSemantic)]);
    assertCleanIntegrity(res1.report.timelineIntegrity);
    expect(res1.rows.moves).toHaveLength(1);
    expect(res1.rows.moves[0]?.mode).toBe("walk");
    expect(res1.rows.moves[0]?.distance_m).toBeCloseTo(209.65, 2);

    const res2 = await convertImportEntries([entryFromJson("ios.json", standaloneHierarchyIos)]);
    assertCleanIntegrity(res2.report.timelineIntegrity);
    expect(res2.rows.stays).toHaveLength(2);
    expect(res2.rows.pois.map((p) => p.name)).toContain("Macy's");
    expect(res2.rows.moves).toHaveLength(2);
  });
});
