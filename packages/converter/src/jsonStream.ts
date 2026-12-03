import { type ParsedTokenInfo, Tokenizer, TokenParser, TokenType } from "@streamparser/json";
import { Gunzip } from "fflate";
import { rootObjectStreamingFallbackChars, rootObjectStreamingFallbackTokens } from "./constants.js";

export type StreamedJsonShape =
  | "root-array"
  | "timeline-items"
  | "google-locations"
  | "google-timeline-objects"
  | "google-semantic-timeline"
  | "root-object";

type StreamValueHandler = (value: unknown, shape: StreamedJsonShape, parentKey?: string) => boolean | undefined;

type StreamJsonOptions = {
  signal?: AbortSignal;
};

export async function streamJsonValues(
  path: string,
  chunks: AsyncIterable<Uint8Array>,
  onValue: StreamValueHandler,
  options: StreamJsonOptions = {},
): Promise<StreamedJsonShape> {
  const tokenizer = new Tokenizer({ stringBufferSize: 64 * 1024 });
  const bufferedTokens: ParsedTokenInfo[] = [];
  let parser: TokenParser | null = null;
  let shape: StreamedJsonShape | null = null;
  let rootIsObject = false;
  let depth = 0;
  let expectingRootKey = false;
  let parserDepth = 0;
  let parserExpectingRootKey = false;
  let parserRootKey: string | undefined;
  let sawToken = false;
  let stopRequested = false;
  let bufferedValueChars = 0;

  const trackParserToken = (token: ParsedTokenInfo): void => {
    if (parserDepth === 1 && parserExpectingRootKey && token.token === TokenType.STRING) {
      parserExpectingRootKey = false;
      parserRootKey = typeof token.value === "string" ? token.value : undefined;
      return;
    }
    if (token.token === TokenType.LEFT_BRACE || token.token === TokenType.LEFT_BRACKET) {
      parserDepth += 1;
      if (parserDepth === 1) {
        parserExpectingRootKey = true;
      }
    } else if (token.token === TokenType.RIGHT_BRACE || token.token === TokenType.RIGHT_BRACKET) {
      parserDepth = Math.max(0, parserDepth - 1);
    } else if (token.token === TokenType.COMMA && parserDepth === 1) {
      parserExpectingRootKey = true;
    }
  };

  const parserPathsForShape = (selectedShape: StreamedJsonShape): string[] => {
    switch (selectedShape) {
      case "root-array":
        return ["$.*"];
      case "timeline-items":
        return ["$.timelineItems.*"];
      case "google-locations":
        return ["$.locations.*"];
      case "google-timeline-objects":
        return ["$.timelineObjects.*"];
      case "google-semantic-timeline":
        return ["$.semanticSegments.*", "$.rawSignals.*"];
      case "root-object":
        return ["$"];
    }
  };

  const beginParsing = (selectedShape: StreamedJsonShape): void => {
    shape = selectedShape;
    parser = new TokenParser({ paths: parserPathsForShape(selectedShape), keepStack: false });
    parser.onValue = ({ value }) => {
      if (!stopRequested && onValue(value, selectedShape, parserRootKey) === true) {
        stopRequested = true;
      }
    };
    for (const token of bufferedTokens) {
      if (stopRequested) {
        break;
      }
      trackParserToken(token);
      parser.write(token);
    }
    bufferedTokens.length = 0;
    bufferedValueChars = 0;
  };

  tokenizer.onToken = (token): void => {
    throwIfAborted(options.signal);
    sawToken = true;
    if (stopRequested) {
      return;
    }
    if (parser) {
      trackParserToken(token);
      parser.write(token);
      return;
    }
    bufferedTokens.push(token);
    bufferedValueChars += tokenValueChars(token);
    if (bufferedTokens.length === 1) {
      if (token.token === TokenType.LEFT_BRACKET) {
        beginParsing("root-array");
      } else if (token.token === TokenType.LEFT_BRACE) {
        rootIsObject = true;
        depth = 1;
        expectingRootKey = true;
      } else {
        throw new Error("History JSON must contain an object or array");
      }
      return;
    }
    if (!rootIsObject) {
      return;
    }
    if (depth === 1 && expectingRootKey && token.token === TokenType.STRING) {
      expectingRootKey = false;
      if (token.value === "timelineItems") {
        beginParsing("timeline-items");
        return;
      }
      if (token.value === "locations") {
        beginParsing("google-locations");
        return;
      }
      if (token.value === "timelineObjects") {
        beginParsing("google-timeline-objects");
        return;
      }
      if (token.value === "semanticSegments" || token.value === "rawSignals") {
        beginParsing("google-semantic-timeline");
        return;
      }
      if (
        token.value === "itemId" ||
        token.value === "placeId" ||
        token.value === "sampleId" ||
        token.value === "segments"
      ) {
        beginParsing("root-object");
        return;
      }
    }
    if (token.token === TokenType.LEFT_BRACE || token.token === TokenType.LEFT_BRACKET) {
      depth += 1;
    } else if (token.token === TokenType.RIGHT_BRACE || token.token === TokenType.RIGHT_BRACKET) {
      depth -= 1;
      if (depth === 0) {
        beginParsing("root-object");
        return;
      }
    } else if (token.token === TokenType.COMMA && depth === 1) {
      expectingRootKey = true;
    }
    if (
      bufferedValueChars > rootObjectStreamingFallbackChars ||
      bufferedTokens.length > rootObjectStreamingFallbackTokens
    ) {
      beginParsing("root-object");
    }
  };

  for await (const chunk of gunzipChunks(path, chunks, options.signal)) {
    throwIfAborted(options.signal);
    if (chunk.byteLength > 0) {
      tokenizer.write(chunk);
    }
    if (stopRequested) {
      break;
    }
  }
  if (!sawToken) {
    throw new Error("History JSON is empty");
  }
  if (!stopRequested) {
    if (!tokenizer.isEnded) {
      tokenizer.end();
    }
    const completedParser = parser as TokenParser | null;
    if (completedParser && !completedParser.isEnded) {
      completedParser.end();
    }
  }
  if (!shape) {
    throw new Error("History JSON has no root value");
  }
  return shape;
}

async function* gunzipChunks(
  path: string,
  chunks: AsyncIterable<Uint8Array>,
  signal?: AbortSignal,
): AsyncGenerator<Uint8Array> {
  const iterator = chunks[Symbol.asyncIterator]();
  try {
    const pending: Uint8Array[] = [];
    let pendingBytes = 0;
    while (pendingBytes < 2) {
      throwIfAborted(signal);
      const next = await iterator.next();
      if (next.done) {
        break;
      }
      if (next.value.byteLength > 0) {
        pending.push(next.value);
        pendingBytes += next.value.byteLength;
      }
    }
    const signature = firstBytes(pending, 2);
    const compressed = path.toLowerCase().endsWith(".gz") || (signature[0] === 0x1f && signature[1] === 0x8b);
    if (!compressed) {
      yield* pending;
      while (true) {
        throwIfAborted(signal);
        const next = await iterator.next();
        if (next.done) {
          return;
        }
        yield next.value;
      }
    }

    const output: Uint8Array[] = [];
    let crc = initialCrc32;
    let outputBytes = 0;
    let compressedBytes = 0;
    let trailer: Uint8Array = new Uint8Array(0);
    let memberCount = 1;
    const gunzip = new Gunzip((chunk) => {
      if (chunk.byteLength > 0) {
        crc = updateCrc32(crc, chunk);
        outputBytes = (outputBytes + chunk.byteLength) >>> 0;
        output.push(chunk);
      }
    });
    gunzip.onmember = () => {
      memberCount += 1;
    };
    const nextChunk = async (): Promise<IteratorResult<Uint8Array>> => {
      const queued = pending.shift();
      return queued ? { value: queued, done: false } : iterator.next();
    };
    let current = await nextChunk();
    while (!current.done) {
      throwIfAborted(signal);
      const next = await nextChunk();
      compressedBytes += current.value.byteLength;
      trailer = trailingBytes(trailer, current.value, 8);
      gunzip.push(current.value, next.done === true);
      while (output.length > 0) {
        throwIfAborted(signal);
        yield output.shift()!;
      }
      current = next;
    }
    while (output.length > 0) {
      throwIfAborted(signal);
      yield output.shift()!;
    }
    if (memberCount !== 1) {
      throw new Error("Concatenated gzip members are not supported");
    }
    if (compressedBytes < 18 || trailer.byteLength !== 8) {
      throw new Error("Invalid gzip trailer");
    }
    const expectedCrc = readU32LE(trailer, 0);
    const expectedSize = readU32LE(trailer, 4);
    const actualCrc = (crc ^ initialCrc32) >>> 0;
    if (actualCrc !== expectedCrc) {
      throw new Error("Gzip CRC does not match its trailer");
    }
    if (outputBytes !== expectedSize) {
      throw new Error("Gzip size does not match its trailer");
    }
  } finally {
    await iterator.return?.(undefined);
  }
}

function tokenValueChars(token: ParsedTokenInfo): number {
  return typeof token.value === "string" ? token.value.length : 0;
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) {
    throw new DOMException("The operation was cancelled", "AbortError");
  }
}

export const initialCrc32 = 0xffffffff;
const crc32Table = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }
  return crc >>> 0;
});

export function updateCrc32(crc: number, bytes: Uint8Array): number {
  let current = crc;
  for (let index = 0; index < bytes.length; index += 1) {
    current = crc32Table[(current ^ bytes[index]!) & 0xff]! ^ (current >>> 8);
  }
  return current >>> 0;
}

function trailingBytes(previous: Uint8Array, next: Uint8Array, count: number): Uint8Array {
  if (next.byteLength >= count) {
    return next.slice(next.byteLength - count);
  }
  const retained = previous.subarray(Math.max(0, previous.byteLength - (count - next.byteLength)));
  const result = new Uint8Array(retained.byteLength + next.byteLength);
  result.set(retained);
  result.set(next, retained.byteLength);
  return result;
}

function readU32LE(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset, true);
}

function firstBytes(chunks: Uint8Array[], count: number): Uint8Array {
  const bytes = new Uint8Array(count);
  let offset = 0;
  for (const chunk of chunks) {
    const remaining = count - offset;
    if (remaining <= 0) {
      break;
    }
    const slice = chunk.subarray(0, remaining);
    bytes.set(slice, offset);
    offset += slice.byteLength;
  }
  return bytes;
}
