// -----------------------------------------------------------------------------
// Minimal Modbus TCP client (function 4, "read input registers"), enough to
// read a KWB boiler's controller. Written on node:net so the integration keeps
// the SDK as its only dependency. Reads are sequential on ONE connection that
// is closed at the end: the controller accepts very few simultaneous clients.
// -----------------------------------------------------------------------------

import net from 'node:net';

const READ_INPUT_REGISTERS = 0x04;
const EXCEPTION_FLAG = 0x80;
const MBAP_HEADER_LENGTH = 7;

/** Build a "read input registers" request frame (MBAP header + PDU). */
export function buildReadRequest({ transactionId, unitId, address, count }) {
  const frame = Buffer.alloc(12);
  frame.writeUInt16BE(transactionId & 0xffff, 0);
  frame.writeUInt16BE(0, 2); // protocol id: always 0
  frame.writeUInt16BE(6, 4); // bytes that follow: unit id + 5 bytes of PDU
  frame.writeUInt8(unitId, 6);
  frame.writeUInt8(READ_INPUT_REGISTERS, 7);
  frame.writeUInt16BE(address, 8);
  frame.writeUInt16BE(count, 10);
  return frame;
}

/**
 * Parse a response frame into the register values (unsigned 16 bits).
 * Throws on a Modbus exception or a malformed frame.
 */
export function parseReadResponse(frame, count) {
  if (frame.length < MBAP_HEADER_LENGTH + 2) {
    throw new Error('Modbus response too short');
  }
  const functionCode = frame.readUInt8(7);
  if (functionCode === (READ_INPUT_REGISTERS | EXCEPTION_FLAG)) {
    throw new Error(`Modbus exception ${frame.readUInt8(8)}`);
  }
  if (functionCode !== READ_INPUT_REGISTERS || frame.readUInt8(8) !== count * 2) {
    throw new Error('Unexpected Modbus response');
  }
  if (frame.length < 9 + count * 2) {
    throw new Error('Modbus response too short');
  }
  return Array.from({ length: count }, (_, i) => frame.readUInt16BE(9 + i * 2));
}

/** Interpret a register as a signed 16-bit integer (temperatures can be < 0). */
export function toSigned(raw) {
  return raw > 0x7fff ? raw - 0x10000 : raw;
}

/**
 * Read single input registers from a device, one after the other.
 * Resolves an object `{ [address]: rawValue }`.
 */
export function readRegisters({ host, port, unitId, timeoutMs = 5000 }, addresses) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    const values = {};
    let pending = Buffer.alloc(0);
    let index = 0;
    let settled = false;

    const finish = (err) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (err) reject(err);
      else resolve(values);
    };
    const next = () => {
      if (index >= addresses.length) return finish();
      socket.write(
        buildReadRequest({ transactionId: index, unitId, address: addresses[index], count: 1 }),
      );
    };

    socket.setTimeout(timeoutMs, () => finish(new Error('Modbus connection timed out')));
    socket.on('error', finish);
    socket.on('close', () => finish(new Error('Modbus connection closed')));
    socket.on('connect', next);
    socket.on('data', (chunk) => {
      pending = Buffer.concat([pending, chunk]);
      if (pending.length < MBAP_HEADER_LENGTH) return;
      const total = 6 + pending.readUInt16BE(4);
      if (pending.length < total) return;
      try {
        values[addresses[index]] = parseReadResponse(pending.subarray(0, total), 1)[0];
      } catch (err) {
        return finish(err);
      }
      pending = pending.subarray(total);
      index += 1;
      next();
    });
  });
}
