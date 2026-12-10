import { describe, expect, test } from 'bun:test';
import {
  DEMO_SHELL_SP_BUFFER,
  DEMO_SHELL_SP_BUFFERS,
  audioContextLatencyHint,
  normalizeSpBuffer,
  spBufferForNode,
  spBufferMs,
} from './script-processor-buffer';

describe('demo-shell buffer sizes (Ableton-ish)', () => {
  test('exposes 128/256/512/1024', () => {
    expect([...DEMO_SHELL_SP_BUFFERS]).toEqual([128, 256, 512, 1024]);
    expect(DEMO_SHELL_SP_BUFFER).toBe(1024);
  });

  test('128 clamps ScriptProcessor to 256 (Chrome/spec)', () => {
    expect(spBufferForNode(128)).toBe(256);
    expect(spBufferForNode(256)).toBe(256);
    expect(spBufferForNode(512)).toBe(512);
    expect(spBufferForNode(1024)).toBe(1024);
  });

  test('latency ms at 48 kHz matches Ableton-ish quantum math', () => {
    expect(spBufferMs(128, 48000)).toBeCloseTo(2.7, 1);
    expect(spBufferMs(256, 48000)).toBeCloseTo(5.3, 1);
    expect(spBufferMs(512, 48000)).toBeCloseTo(10.7, 1);
    expect(spBufferMs(1024, 48000)).toBeCloseTo(21.3, 1);
  });

  test('AudioContext latencyHint is preferred/sr seconds', () => {
    expect(audioContextLatencyHint(128, 48000)).toBeCloseTo(128 / 48000, 8);
    expect(normalizeSpBuffer(200)).toBe(256);
  });
});
