(() => {
  const CONTAINER_BOXES = new Set(["moov", "trak", "mdia", "minf", "stbl", "udta", "edts"]);
  const SENSITIVE_VIDEO_BOXES = new Set(["udta", "meta", "uuid", "XMP_"]);
  const SENSITIVE_PNG_CHUNKS = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);

  function readAscii(view, offset, length) {
    let out = "";
    const end = Math.min(view.byteLength, offset + length);
    for (let i = offset; i < end; i++) {
      const code = view.getUint8(i);
      if (code >= 32 && code <= 126) out += String.fromCharCode(code);
    }
    return out;
  }

  function stripJpeg(bytes) {
    const chunks = [bytes.subarray(0, 2)];
    let offset = 2;
    let removed = 0;

    while (offset + 1 < bytes.byteLength) {
      if (bytes[offset] !== 0xff) {
        chunks.push(bytes.subarray(offset));
        break;
      }
      let markerPos = offset + 1;
      while (markerPos < bytes.byteLength && bytes[markerPos] === 0xff) markerPos++;
      if (markerPos >= bytes.byteLength) break;

      const marker = bytes[markerPos];
      if (marker === 0xda || marker === 0xd9) {
        chunks.push(bytes.subarray(offset));
        break;
      }
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        chunks.push(bytes.subarray(offset, markerPos + 1));
        offset = markerPos + 1;
        continue;
      }
      if (markerPos + 2 >= bytes.byteLength) {
        chunks.push(bytes.subarray(offset));
        break;
      }

      const segLength = (bytes[markerPos + 1] << 8) | bytes[markerPos + 2];
      if (segLength < 2 || markerPos + 1 + segLength > bytes.byteLength) {
        chunks.push(bytes.subarray(offset));
        break;
      }

      const nextOffset = markerPos + 1 + segLength;
      const isSensitive = (marker >= 0xe1 && marker <= 0xed) || marker === 0xef || marker === 0xfe;
      if (isSensitive) {
        removed++;
      } else {
        chunks.push(bytes.subarray(offset, nextOffset));
      }
      offset = nextOffset;
    }

    const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (const c of chunks) {
      out.set(c, cursor);
      cursor += c.byteLength;
    }
    return { bytes: out, blocksRemoved: removed };
  }

  function stripPng(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const chunks = [bytes.subarray(0, 8)];
    let offset = 8;
    let removed = 0;

    while (offset + 12 <= bytes.byteLength) {
      const length = view.getUint32(offset, false);
      const type = readAscii(view, offset + 4, 4);
      const totalChunkSize = 12 + length;
      if (offset + totalChunkSize > bytes.byteLength) {
        chunks.push(bytes.subarray(offset));
        break;
      }
      if (SENSITIVE_PNG_CHUNKS.has(type)) {
        removed++;
      } else {
        chunks.push(bytes.subarray(offset, offset + totalChunkSize));
      }
      offset += totalChunkSize;
      if (type === "IEND") break;
    }

    const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (const c of chunks) {
      out.set(c, cursor);
      cursor += c.byteLength;
    }
    return { bytes: out, blocksRemoved: removed };
  }

  function stripVideo(src) {
    const out = new Uint8Array(src.byteLength);
    out.set(src);
    const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
    let removed = 0;

    function scrub(start, end) {
      let pos = start;
      while (pos + 8 <= end && pos + 8 <= view.byteLength) {
        let size = view.getUint32(pos, false);
        const type = readAscii(view, pos + 4, 4);
        let headerSize = 8;

        if (size === 1) {
          if (pos + 16 > end) break;
          size = view.getUint32(pos + 8, false) * 4294967296 + view.getUint32(pos + 12, false);
          headerSize = 16;
        } else if (size === 0) {
          size = end - pos;
        }
        if (size < headerSize || pos + size > end || !type.trim()) break;

        const payloadStart = pos + headerSize;
        const payloadEnd = pos + size;

        if (SENSITIVE_VIDEO_BOXES.has(type)) {
          out[pos + 4] = 0x66;
          out[pos + 5] = 0x72;
          out[pos + 6] = 0x65;
          out[pos + 7] = 0x65;
          out.fill(0, payloadStart, payloadEnd);
          removed++;
        } else {
          if ((type === "mvhd" || type === "tkhd" || type === "mdhd") && payloadStart + 12 <= payloadEnd) {
            const version = view.getUint8(payloadStart);
            if (version === 0) {
              if (view.getUint32(payloadStart + 4, false) !== 0) removed++;
              view.setUint32(payloadStart + 4, 0, false);
              view.setUint32(payloadStart + 8, 0, false);
            } else if (version === 1 && payloadStart + 20 <= payloadEnd) {
              out.fill(0, payloadStart + 4, payloadStart + 20);
              removed++;
            }
          }
          if (CONTAINER_BOXES.has(type)) scrub(payloadStart, payloadEnd);
        }
        pos += size;
      }
    }

    scrub(0, view.byteLength);
    return { bytes: out, blocksRemoved: removed };
  }

  async function sanitizeFileLossless(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (bytes.byteLength >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
      const res = stripJpeg(bytes);
      return {
        cleanFile: new File([res.bytes], file.name, { type: file.type || "image/jpeg", lastModified: Date.now() }),
        blocksRemoved: res.blocksRemoved,
        supported: true,
      };
    }

    if (bytes.byteLength >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
      const res = stripPng(bytes);
      return {
        cleanFile: new File([res.bytes], file.name, { type: file.type || "image/png", lastModified: Date.now() }),
        blocksRemoved: res.blocksRemoved,
        supported: true,
      };
    }

    if (bytes.byteLength >= 12) {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const fourCC = readAscii(view, 4, 4);
      if (["ftyp", "moov", "wide", "mdat", "free"].includes(fourCC)) {
        const res = stripVideo(bytes);
        return {
          cleanFile: new File([res.bytes], file.name, { type: file.type || "video/mp4", lastModified: Date.now() }),
          blocksRemoved: res.blocksRemoved,
          supported: true,
        };
      }
    }

    return { cleanFile: file, blocksRemoved: 0, supported: false };
  }

  globalThis.FankareMediaSanitizer = { sanitizeFileLossless };
})();
