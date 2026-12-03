import type { ObservationEvidence } from "./evidenceLedger.js";
import { haversineDistance, validLatLon } from "./geo.js";
import { mapActivityType } from "./modes.js";
import { extractTimezoneOffsetSeconds, parseImportTimestamp } from "./time.js";
import type { MoveMode } from "./types.js";

type JsonObject = Record<string, unknown>;

export const googleObservationTimelineItemId = "google:obs";

export type GooglePoint = {
  lat: number;
  lon: number;
};

export type GoogleTimedPoint = {
  coord: [number, number];
  ts: number | null;
  accuracyM: number | null;
};

export type GoogleVisitRecord = {
  key: string;
  startTs: number;
  endTs: number;
  startTzOffset: number | null;
  endTzOffset: number | null;
  lat: number;
  lon: number;
  placeId: string | null;
  name: string | null;
  address: string | null;
  semanticType: string | null;
  isAnchor: boolean;
  hierarchyLevel: number;
  accuracyM: number | null;
  source: "takeout-semantic" | "android-timeline" | "ios-timeline";
  revision: number;
};

export type GoogleActivityRecord = {
  key: string;
  startTs: number;
  endTs: number;
  startTzOffset: number | null;
  endTzOffset: number | null;
  mode: MoveMode;
  rawActivityType: string | null;
  distanceM: number | null;
  startPoint: GooglePoint | null;
  endPoint: GooglePoint | null;
  rawPathPoints: GoogleTimedPoint[];
  waypointCoords: Array<[number, number]>;
  source: "takeout-semantic" | "android-timeline" | "ios-timeline";
  revision: number;
};

export type GoogleSegmentExtraction = {
  recognized: boolean;
  visits: GoogleVisitRecord[];
  activities: GoogleActivityRecord[];
  observations: ObservationEvidence[];
};

const googleAnchorSemanticTypes = new Set(["TYPE_HOME", "TYPE_WORK", "HOME", "WORK", "INFERRED_HOME", "INFERRED_WORK"]);

export function asJsonObject(value: unknown): JsonObject | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as JsonObject;
  }
  return null;
}

export function googleStringValue(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function parseGoogleNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function parseGoogleTimestamp(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value / 1000 : null;
  }
  const str = googleStringValue(value);
  if (!str) {
    return null;
  }
  if (/^\d{10,16}$/.test(str)) {
    const ms = Number(str);
    return Number.isFinite(ms) && ms > 0 ? ms / 1000 : null;
  }
  return parseImportTimestamp(str);
}

export function parseGoogleTimezoneOffset(explicitMinutes: unknown, isoString: string | null): number | null {
  const minutes = parseGoogleNumber(explicitMinutes);
  if (minutes !== null) {
    const seconds = Math.round(minutes * 60);
    if (seconds >= -50_400 && seconds <= 50_400) {
      return seconds;
    }
  }
  if (!isoString) {
    return null;
  }
  const trimmed = isoString.trim();
  if (!/([+-]\d{2}:?\d{2})$/.test(trimmed)) {
    return null;
  }
  return extractTimezoneOffsetSeconds(trimmed);
}

export function parseGoogleLocationString(value: string): GooglePoint | null {
  const normalized = value.trim().replaceAll("−", "-");
  if (!normalized) {
    return null;
  }
  if (normalized.toLowerCase().startsWith("geo:")) {
    const coordsPart = normalized.slice(4).split(";")[0] ?? "";
    const parts = coordsPart.split(",").map((part) => Number(part.trim()));
    if (parts.length >= 2) {
      return validateGooglePoint(parts[0]!, parts[1]!);
    }
    return null;
  }
  const cleaned = normalized.replaceAll("°", "");
  const parts = cleaned.split(",").map((part) => Number(part.trim()));
  if (parts.length === 2) {
    return validateGooglePoint(parts[0]!, parts[1]!);
  }
  return null;
}

export function parseGoogleLocation(value: unknown): GooglePoint | null {
  if (typeof value === "string") {
    return parseGoogleLocationString(value);
  }
  const obj = asJsonObject(value);
  if (!obj) {
    return null;
  }

  const latE7 = parseGoogleNumber(obj.latitudeE7 ?? obj.latE7);
  const lonE7 = parseGoogleNumber(obj.longitudeE7 ?? obj.lngE7 ?? obj.lonE7);
  if (latE7 !== null && lonE7 !== null) {
    return validateGooglePoint(latE7 / 1e7, lonE7 / 1e7);
  }

  const latDeg = parseGoogleNumber(obj.latitude ?? obj.lat);
  const lonDeg = parseGoogleNumber(obj.longitude ?? obj.lng ?? obj.lon);
  if (latDeg !== null && lonDeg !== null) {
    return validateGooglePoint(latDeg, lonDeg);
  }

  const nested = obj.latLng ?? obj.LatLng ?? obj.placeLocation;
  if (nested !== undefined && nested !== value) {
    return parseGoogleLocation(nested);
  }

  return null;
}

function validateGooglePoint(lat: number, lon: number): GooglePoint | null {
  if (!validLatLon(lat, lon)) {
    return null;
  }
  if (lat === 0 && lon === 0) {
    return null;
  }
  return { lat, lon };
}

export function normalizeGoogleActivityType(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s/-]+/g, "_");
  return normalized.length > 0 ? normalized : null;
}

function isGoogleStillActivity(activity: string | null): boolean {
  const normalized = normalizeGoogleActivityType(activity);
  return normalized === "still" || normalized === "stationary";
}

function isGoogleAnchorType(semanticType: string | null): boolean {
  if (!semanticType) {
    return false;
  }
  return googleAnchorSemanticTypes.has(semanticType.trim().toUpperCase());
}

export function isGoogleRecord(value: unknown): boolean {
  const obj = asJsonObject(value);
  if (!obj) {
    return false;
  }
  return (
    parseGoogleLocation(obj) !== null &&
    parseGoogleTimestamp(obj.timestamp ?? obj.timestampMs) !== null &&
    (obj.latitudeE7 !== undefined || obj.latE7 !== undefined)
  );
}

export function isGoogleTimelineObject(value: unknown): boolean {
  const obj = asJsonObject(value);
  if (!obj) {
    return false;
  }
  return asJsonObject(obj.placeVisit) !== null || asJsonObject(obj.activitySegment) !== null;
}

export function isGoogleAndroidRawSignal(value: unknown): boolean {
  const obj = asJsonObject(value);
  if (!obj) {
    return false;
  }
  return (
    asJsonObject(obj.position) !== null ||
    asJsonObject(obj.activityRecord) !== null ||
    asJsonObject(obj.wifiScan) !== null
  );
}

export function isGoogleSemanticSegment(value: unknown): boolean {
  const obj = asJsonObject(value);
  if (!obj) {
    return false;
  }
  if (obj.isVisit !== undefined || obj.segments !== undefined || obj.date !== undefined) {
    return false;
  }
  if (googleStringValue(obj.startTime) === null) {
    return false;
  }
  return (
    asJsonObject(obj.visit) !== null ||
    asJsonObject(obj.activity) !== null ||
    Array.isArray(obj.timelinePath) ||
    asJsonObject(obj.timelineMemory) !== null
  );
}

export function isGoogleIosTimelineSegment(value: unknown): boolean {
  if (!isGoogleSemanticSegment(value)) {
    return false;
  }
  const obj = asJsonObject(value)!;
  const visit = asJsonObject(obj.visit);
  const topVisit = asJsonObject(visit?.topCandidate);
  if (typeof topVisit?.placeLocation === "string" || googleStringValue(topVisit?.placeID) !== null) {
    return true;
  }
  const activity = asJsonObject(obj.activity);
  if (typeof activity?.start === "string" || typeof activity?.end === "string") {
    return true;
  }
  if (Array.isArray(obj.timelinePath)) {
    const first = asJsonObject(obj.timelinePath[0]);
    if (
      typeof first?.point === "string" &&
      (first.point.startsWith("geo:") || first.durationMinutesOffsetFromStartTime !== undefined)
    ) {
      return true;
    }
  }
  return true;
}

function buildGoogleObservation(input: {
  ts: number;
  point: GooglePoint | null;
  altitude?: number | null;
  horizontalAccuracy?: number | null;
  verticalAccuracy?: number | null;
  speed?: number | null;
  course?: number | null;
  timezoneOffset?: number | null;
  activity?: string | null;
  activityRank?: number;
}): ObservationEvidence | null {
  if (!Number.isFinite(input.ts) || input.ts < 0) {
    return null;
  }
  const normalizedActivity = normalizeGoogleActivityType(input.activity);
  const mappedActivity =
    normalizedActivity === null ? null : normalizedActivity === "still" ? "stationary" : normalizedActivity;
  if (!input.point && !mappedActivity) {
    return null;
  }
  const hAcc =
    input.horizontalAccuracy !== undefined && input.horizontalAccuracy !== null && input.horizontalAccuracy >= 0
      ? input.horizontalAccuracy
      : null;
  const identity = input.point
    ? `google:obs:${input.ts.toFixed(3)}:${input.point.lat.toFixed(7)}:${input.point.lon.toFixed(7)}`
    : `google:act:${input.ts.toFixed(3)}:${mappedActivity ?? ""}`;
  const locationValues = [input.altitude, hAcc, input.verticalAccuracy, input.speed, input.course].filter(
    (v) => v !== undefined && v !== null,
  ).length;

  return {
    identity,
    sampleId: null,
    timelineItemId: googleObservationTimelineItemId,
    ts: input.ts,
    lat: input.point?.lat ?? null,
    lon: input.point?.lon ?? null,
    altitude: input.altitude ?? null,
    horizontalAccuracy: hAcc,
    verticalAccuracy: input.verticalAccuracy ?? null,
    speed: input.speed !== undefined && input.speed !== null && input.speed >= 0 ? input.speed : null,
    speedAccuracy: null,
    course:
      input.course !== undefined && input.course !== null && input.course >= 0
        ? input.course >= 360
          ? input.course % 360
          : input.course
        : null,
    courseAccuracy: null,
    timezoneOffset: input.timezoneOffset ?? null,
    locationQuality: input.point ? (hAcc === null ? 0 : 1_000_000 - hAcc) + locationValues : -1,
    locationTie: [input.point?.lat ?? "", input.point?.lon ?? "", hAcc ?? ""].join("|"),
    activity: mappedActivity,
    activityRank: mappedActivity ? (input.activityRank ?? 2) : 0,
    movingState: mappedActivity === "stationary" ? "stationary" : mappedActivity ? "moving" : null,
    movingStateRank: mappedActivity ? 1 : 0,
    revision: 0,
  };
}

export function extractFromTakeoutRecord(value: unknown): ObservationEvidence | null {
  const obj = asJsonObject(value);
  if (!obj) {
    return null;
  }
  const point = parseGoogleLocation(obj);
  const ts = parseGoogleTimestamp(obj.timestamp ?? obj.timestampMs);
  if (ts === null || !point) {
    return null;
  }
  const isoStr = googleStringValue(obj.timestamp);
  const topActivity = topTakeoutRecordActivity(obj.activity);

  return buildGoogleObservation({
    ts,
    point,
    altitude: parseGoogleNumber(obj.altitude),
    horizontalAccuracy: parseGoogleNumber(obj.accuracy),
    verticalAccuracy: parseGoogleNumber(obj.verticalAccuracy),
    speed: parseGoogleNumber(obj.velocity),
    course: parseGoogleNumber(obj.heading),
    timezoneOffset: parseGoogleTimezoneOffset(null, isoStr),
    activity: topActivity,
    activityRank: topActivity ? 1 : 0,
  });
}

function topTakeoutRecordActivity(value: unknown): string | null {
  if (!Array.isArray(value)) {
    return null;
  }
  let bestType: string | null = null;
  let bestConfidence = -1;
  for (const entry of value) {
    const entryObj = asJsonObject(entry);
    const activities = entryObj?.activity;
    if (!Array.isArray(activities)) {
      continue;
    }
    for (const candidate of activities) {
      const candObj = asJsonObject(candidate);
      const type = googleStringValue(candObj?.type);
      const confidence = parseGoogleNumber(candObj?.confidence) ?? 0;
      if (type && confidence > bestConfidence) {
        bestConfidence = confidence;
        bestType = type;
      }
    }
  }
  return bestType;
}

export function extractFromTakeoutTimelineObject(value: unknown): GoogleSegmentExtraction {
  const obj = asJsonObject(value);
  const visits: GoogleVisitRecord[] = [];
  const activities: GoogleActivityRecord[] = [];
  const observations: ObservationEvidence[] = [];
  if (!obj) {
    return { recognized: false, visits, activities, observations };
  }

  const placeVisit = asJsonObject(obj.placeVisit);
  if (placeVisit) {
    const duration = asJsonObject(placeVisit.duration);
    const startRaw = duration?.startTimestamp ?? duration?.startTimestampMs;
    const endRaw = duration?.endTimestamp ?? duration?.endTimestampMs;
    const startTs = parseGoogleTimestamp(startRaw);
    const endTs = parseGoogleTimestamp(endRaw);
    const location = asJsonObject(placeVisit.location);
    const coords =
      parseGoogleLocation(location) ??
      parseGoogleLocation({ latE7: placeVisit.centerLatE7, lngE7: placeVisit.centerLngE7 });
    if (startTs !== null && endTs !== null && endTs > startTs && coords) {
      const startTzOffset = parseGoogleTimezoneOffset(null, googleStringValue(duration?.startTimestamp));
      const endTzOffset = parseGoogleTimezoneOffset(null, googleStringValue(duration?.endTimestamp)) ?? startTzOffset;
      const semanticType = googleStringValue(location?.semanticType ?? placeVisit.semanticType);
      const placeId = googleStringValue(location?.placeId ?? location?.placeID);
      const name = googleStringValue(location?.name);
      const address = googleStringValue(location?.address);
      const accuracyM = parseGoogleNumber(placeVisit.locationConfidence);
      const confidenceRadius =
        accuracyM !== null && accuracyM > 0 && accuracyM <= 100 ? null : parseGoogleNumber(placeVisit.radiusMeters);

      visits.push({
        key: `takeout:visit:${startTs}:${endTs}:${coords.lat.toFixed(5)}:${coords.lon.toFixed(5)}`,
        startTs,
        endTs,
        startTzOffset,
        endTzOffset,
        lat: coords.lat,
        lon: coords.lon,
        placeId,
        name,
        address,
        semanticType,
        isAnchor: isGoogleAnchorType(semanticType),
        hierarchyLevel: 0,
        accuracyM: confidenceRadius,
        source: "takeout-semantic",
        revision: (name ? 2 : 0) + (placeId ? 1 : 0),
      });
    }
    return { recognized: true, visits, activities, observations };
  }

  const segment = asJsonObject(obj.activitySegment);
  if (segment) {
    const duration = asJsonObject(segment.duration);
    const startTs = parseGoogleTimestamp(duration?.startTimestamp ?? duration?.startTimestampMs);
    const endTs = parseGoogleTimestamp(duration?.endTimestamp ?? duration?.endTimestampMs);
    if (startTs !== null && endTs !== null && endTs > startTs) {
      const startTzOffset = parseGoogleTimezoneOffset(null, googleStringValue(duration?.startTimestamp));
      const endTzOffset = parseGoogleTimezoneOffset(null, googleStringValue(duration?.endTimestamp)) ?? startTzOffset;
      const startPoint = parseGoogleLocation(segment.startLocation);
      const endPoint = parseGoogleLocation(segment.endLocation);
      const waypointPath = asJsonObject(segment.waypointPath);
      const rawActivityType =
        googleStringValue(segment.activityType) ??
        googleStringValue(waypointPath?.travelMode) ??
        topSemanticSegmentActivity(segment.activities);

      if (isGoogleStillActivity(rawActivityType)) {
        const stayPoint = startPoint ?? endPoint;
        if (stayPoint) {
          visits.push({
            key: `takeout:still:${startTs}:${endTs}:${stayPoint.lat.toFixed(5)}:${stayPoint.lon.toFixed(5)}`,
            startTs,
            endTs,
            startTzOffset,
            endTzOffset,
            lat: stayPoint.lat,
            lon: stayPoint.lon,
            placeId: null,
            name: null,
            address: null,
            semanticType: null,
            isAnchor: false,
            hierarchyLevel: 0,
            accuracyM: null,
            source: "takeout-semantic",
            revision: 0,
          });
        }
        return { recognized: true, visits, activities, observations };
      }

      const transitPath = asJsonObject(segment.transitPath);
      const transitType = googleStringValue(transitPath?.transitType);
      const effectiveMode = resolveGoogleActivityMode(rawActivityType, transitType);

      const rawPathPoints = extractTakeoutRawPathPoints(segment, rawActivityType, observations, startTzOffset);
      const waypointCoords = extractTakeoutWaypointCoords(segment);
      const distanceM = parseGoogleNumber(segment.distance) ?? parseGoogleNumber(waypointPath?.distanceMeters);

      activities.push({
        key: `takeout:move:${startTs}:${endTs}:${effectiveMode}`,
        startTs,
        endTs,
        startTzOffset,
        endTzOffset,
        mode: effectiveMode,
        rawActivityType,
        distanceM: distanceM !== null && distanceM > 0 ? distanceM : null,
        startPoint,
        endPoint,
        rawPathPoints,
        waypointCoords,
        source: "takeout-semantic",
        revision: rawPathPoints.length > 0 ? 3 : waypointCoords.length > 0 ? 2 : 1,
      });
    }
    return { recognized: true, visits, activities, observations };
  }

  return { recognized: false, visits, activities, observations };
}

function topSemanticSegmentActivity(value: unknown): string | null {
  if (!Array.isArray(value)) {
    return null;
  }
  let bestType: string | null = null;
  let bestProbability = Number.NEGATIVE_INFINITY;
  for (const item of value) {
    const obj = asJsonObject(item);
    const type = googleStringValue(obj?.activityType);
    if (!type) {
      continue;
    }
    const probability = parseGoogleNumber(obj?.probability) ?? 0;
    if (bestType === null || probability > bestProbability) {
      bestProbability = probability;
      bestType = type;
    }
  }
  return bestType;
}

function resolveGoogleActivityMode(rawActivityType: string | null, transitType: string | null): MoveMode {
  const normalized = normalizeGoogleActivityType(rawActivityType);
  if (transitType) {
    const transitMapped = mapActivityType(transitType);
    if (
      transitMapped !== "other" &&
      (!normalized || normalized === "in_transit" || normalized === "unknown_activity_type" || normalized === "unknown")
    ) {
      return transitMapped;
    }
  }
  const primaryMapped = mapActivityType(rawActivityType);
  if (primaryMapped !== "other") {
    return primaryMapped;
  }
  return transitType ? mapActivityType(transitType) : "other";
}

function extractTakeoutRawPathPoints(
  segment: JsonObject,
  rawActivityType: string | null,
  observations: ObservationEvidence[],
  fallbackTzOffset: number | null,
): GoogleTimedPoint[] {
  const simplifiedRawPath = asJsonObject(segment.simplifiedRawPath);
  const rawPoints = simplifiedRawPath?.points;
  if (!Array.isArray(rawPoints)) {
    return [];
  }
  const result: GoogleTimedPoint[] = [];
  for (const item of rawPoints) {
    const pointObj = asJsonObject(item);
    if (!pointObj) {
      continue;
    }
    const coords = parseGoogleLocation(pointObj);
    if (!coords) {
      continue;
    }
    const isoStr = googleStringValue(pointObj.timestamp);
    const ts = parseGoogleTimestamp(pointObj.timestamp ?? pointObj.timestampMs);
    const accuracyM = parseGoogleNumber(pointObj.accuracyMeters);
    result.push({ coord: [coords.lon, coords.lat], ts, accuracyM });
    if (ts !== null) {
      const obs = buildGoogleObservation({
        ts,
        point: coords,
        horizontalAccuracy: accuracyM,
        timezoneOffset: parseGoogleTimezoneOffset(null, isoStr) ?? fallbackTzOffset,
        activity: rawActivityType,
        activityRank: 2,
      });
      if (obs) {
        observations.push(obs);
      }
    }
  }
  return result;
}

function extractTakeoutWaypointCoords(segment: JsonObject): Array<[number, number]> {
  const coords: Array<[number, number]> = [];
  const waypointPath = asJsonObject(segment.waypointPath);
  if (Array.isArray(waypointPath?.waypoints)) {
    for (const wp of waypointPath.waypoints) {
      const pt = parseGoogleLocation(wp);
      if (pt) {
        coords.push([pt.lon, pt.lat]);
      }
    }
  }
  if (coords.length >= 2) {
    return coords;
  }
  const transitPath = asJsonObject(segment.transitPath);
  const stops = transitPath?.transitStops ?? transitPath?.stopDetails;
  if (Array.isArray(stops)) {
    for (const stop of stops) {
      const stopObj = asJsonObject(stop);
      const pt = parseGoogleLocation(stopObj?.location ?? stopObj);
      if (pt) {
        coords.push([pt.lon, pt.lat]);
      }
    }
  }
  return coords;
}

export function extractFromSemanticSegment(
  value: unknown,
  source: "android-timeline" | "ios-timeline",
): GoogleSegmentExtraction {
  const obj = asJsonObject(value);
  const visits: GoogleVisitRecord[] = [];
  const activities: GoogleActivityRecord[] = [];
  const observations: ObservationEvidence[] = [];
  if (!obj || !isGoogleSemanticSegment(obj)) {
    return { recognized: false, visits, activities, observations };
  }

  const startIso = googleStringValue(obj.startTime);
  const endIso = googleStringValue(obj.endTime);
  const startTs = parseGoogleTimestamp(startIso);
  const endTs = parseGoogleTimestamp(endIso);
  const startTzOffset = parseGoogleTimezoneOffset(obj.startTimeTimezoneUtcOffsetMinutes, startIso);
  const endTzOffset = parseGoogleTimezoneOffset(obj.endTimeTimezoneUtcOffsetMinutes, endIso) ?? startTzOffset;

  const visit = asJsonObject(obj.visit);
  if (visit && startTs !== null && endTs !== null && endTs > startTs) {
    const parsedHierarchy = parseGoogleNumber(visit.hierarchyLevel);
    const hierarchyLevel = parsedHierarchy !== null && parsedHierarchy > 0 ? Math.round(parsedHierarchy) : 0;
    const topCandidate = asJsonObject(visit.topCandidate);
    const coords = parseGoogleLocation(topCandidate?.placeLocation) ?? parseGoogleLocation(visit.placeLocation);
    if (coords) {
      const placeId = googleStringValue(topCandidate?.placeId ?? topCandidate?.placeID);
      const semanticType = googleStringValue(topCandidate?.semanticType);
      const name = googleStringValue(topCandidate?.name);
      visits.push({
        key: `${source}:visit:${startTs}:${endTs}:${coords.lat.toFixed(5)}:${coords.lon.toFixed(5)}`,
        startTs,
        endTs,
        startTzOffset,
        endTzOffset,
        lat: coords.lat,
        lon: coords.lon,
        placeId,
        name,
        address: googleStringValue(topCandidate?.address),
        semanticType,
        isAnchor: isGoogleAnchorType(semanticType),
        hierarchyLevel,
        accuracyM: null,
        source,
        revision: (hierarchyLevel === 0 ? 4 : 0) + (name ? 2 : 0) + (placeId ? 1 : 0),
      });
    }
  }

  const activity = asJsonObject(obj.activity);
  if (activity && startTs !== null && endTs !== null && endTs > startTs) {
    const topCandidate = asJsonObject(activity.topCandidate);
    const rawActivityType = googleStringValue(topCandidate?.type ?? activity.activityType);
    const startPoint = parseGoogleLocation(activity.start);
    const endPoint = parseGoogleLocation(activity.end);
    const distanceM = parseGoogleNumber(activity.distanceMeters);

    if (isGoogleStillActivity(rawActivityType)) {
      const stayPoint = startPoint ?? endPoint;
      if (stayPoint) {
        visits.push({
          key: `${source}:still:${startTs}:${endTs}:${stayPoint.lat.toFixed(5)}:${stayPoint.lon.toFixed(5)}`,
          startTs,
          endTs,
          startTzOffset,
          endTzOffset,
          lat: stayPoint.lat,
          lon: stayPoint.lon,
          placeId: null,
          name: null,
          address: null,
          semanticType: null,
          isAnchor: false,
          hierarchyLevel: 0,
          accuracyM: null,
          source,
          revision: 0,
        });
      }
    } else {
      const mode = mapActivityType(rawActivityType);
      activities.push({
        key: `${source}:move:${startTs}:${endTs}:${mode}`,
        startTs,
        endTs,
        startTzOffset,
        endTzOffset,
        mode,
        rawActivityType,
        distanceM: distanceM !== null && distanceM > 0 ? distanceM : null,
        startPoint,
        endPoint,
        rawPathPoints: [],
        waypointCoords: [],
        source,
        revision: distanceM !== null ? 2 : 1,
      });
    }
  }

  if (Array.isArray(obj.timelinePath)) {
    for (const entry of obj.timelinePath) {
      const entryObj = asJsonObject(entry);
      if (!entryObj) {
        continue;
      }
      const coords = parseGoogleLocation(entryObj.point ?? entryObj);
      if (!coords) {
        continue;
      }
      const entryIso = googleStringValue(entryObj.time);
      let ts = parseGoogleTimestamp(entryIso);
      if (ts === null && startTs !== null) {
        const offsetMin = parseGoogleNumber(entryObj.durationMinutesOffsetFromStartTime);
        if (offsetMin !== null && offsetMin >= 0) {
          ts = startTs + offsetMin * 60;
        }
      }
      if (ts === null) {
        continue;
      }
      const obs = buildGoogleObservation({
        ts,
        point: coords,
        timezoneOffset: parseGoogleTimezoneOffset(null, entryIso) ?? startTzOffset,
        activity: null,
        activityRank: 0,
      });
      if (obs) {
        observations.push(obs);
      }
    }
  }

  return { recognized: true, visits, activities, observations };
}

export function extractFromAndroidRawSignal(value: unknown): ObservationEvidence | null {
  const obj = asJsonObject(value);
  if (!obj) {
    return null;
  }
  const position = asJsonObject(obj.position);
  if (position) {
    const point = parseGoogleLocation(position);
    const isoStr = googleStringValue(position.timestamp);
    const ts = parseGoogleTimestamp(isoStr ?? position.timestampMs);
    if (ts !== null && point) {
      return buildGoogleObservation({
        ts,
        point,
        altitude: parseGoogleNumber(position.altitudeMeters),
        horizontalAccuracy: parseGoogleNumber(position.accuracyMeters),
        speed: parseGoogleNumber(position.speedMetersPerSecond),
        timezoneOffset: parseGoogleTimezoneOffset(null, isoStr),
        activity: null,
        activityRank: 0,
      });
    }
  }

  const activityRecord = asJsonObject(obj.activityRecord);
  if (activityRecord) {
    const isoStr = googleStringValue(activityRecord.timestamp);
    const ts = parseGoogleTimestamp(isoStr);
    const probable = Array.isArray(activityRecord.probableActivities) ? activityRecord.probableActivities : [];
    let bestType: string | null = null;
    let bestConf = -1;
    for (const candidate of probable) {
      const candObj = asJsonObject(candidate);
      const type = googleStringValue(candObj?.type);
      const conf = parseGoogleNumber(candObj?.confidence) ?? 0;
      if (type && conf > bestConf) {
        bestConf = conf;
        bestType = type;
      }
    }
    if (ts !== null && bestType) {
      return buildGoogleObservation({
        ts,
        point: null,
        timezoneOffset: parseGoogleTimezoneOffset(null, isoStr),
        activity: bestType,
        activityRank: 2,
      });
    }
  }

  return null;
}

export function dominantGoogleSampleMoveMode(
  samples: Array<{ activity?: string | null; speedMps?: number | null }>,
): MoveMode {
  const counts = new Map<MoveMode, number>();
  for (const sample of samples) {
    const raw = sample.activity;
    if (!raw || isGoogleStillActivity(raw) || raw === "unknown" || raw === "uncertain") {
      continue;
    }
    const mode = mapActivityType(raw);
    if (mode !== "other") {
      counts.set(mode, (counts.get(mode) ?? 0) + 1);
    }
  }
  if (counts.size > 0) {
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]![0];
  }
  const speeds = samples.map((s) => s.speedMps).filter((v): v is number => v !== undefined && v !== null && v > 0);
  if (speeds.length > 0) {
    const sorted = [...speeds].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)]!;
    if (med < 2.2) return "walk";
    if (med < 4.5) return "run";
    if (med < 9.0) return "bicycle";
    if (med < 55.0) return "car";
    if (med >= 100.0) return "airplane";
  }
  return "other";
}

export function googleStayAnchorRadiusM(maxDistanceM: number, medianAccuracyM: number | null): number {
  return Math.max(50, Math.min(200, Math.round(Math.max(maxDistanceM, medianAccuracyM ?? 0))));
}

export function pointDistanceM(lhs: GooglePoint, rhs: GooglePoint): number {
  return haversineDistance(lhs.lat, lhs.lon, rhs.lat, rhs.lon);
}
