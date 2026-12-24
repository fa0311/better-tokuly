import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PressHold } from "./press-hold";

const at = (timeStamp: number, clientX = 0, clientY = 0) => ({ timeStamp, clientX, clientY });

describe("a press that may be a hold", () => {
  let told: boolean[];
  let hold: PressHold;
  beforeEach(() => {
    vi.useFakeTimers();
    told = [];
    hold = new PressHold({ ms: 200, slop: 10, onHold: (holding) => told.push(holding) });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is one when the finger rests, also when it wanders later", () => {
    hold.start(at(1000));
    vi.advanceTimersByTime(200);
    expect(told).toEqual([true]);
    expect(hold.move(at(1300, 0, 50))).toBe(true);
    expect(hold.end(at(1400, 0, 50))).toBe(true);
    expect(told).toEqual([true, false]);
  });

  it("is none once the finger travelled, however long it stays down", () => {
    hold.start(at(1000));
    expect(hold.move(at(1050, 20))).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(hold.end(at(2000, 20))).toBe(false);
    expect(told).toEqual([]);
  });

  it("is still one after a tremble within the slop", () => {
    hold.start(at(1000));
    hold.move(at(1050, 4));
    vi.advanceTimersByTime(200);
    expect(told).toEqual([true]);
  });

  it("is taken back when a busy page hears of a swipe only after the timer", () => {
    hold.start(at(1000));
    vi.advanceTimersByTime(200);
    // Made after 60 ms, heard now.
    expect(hold.move(at(1060, 30))).toBe(false);
    expect(told).toEqual([true, false]);
    expect(hold.end(at(1150, 200))).toBe(false);
  });

  it("is taken back by a move in time that the browser folded into a later one", () => {
    hold.start(at(1000));
    vi.advanceTimersByTime(200);
    const late = { ...at(1400, 200), getCoalescedEvents: () => [at(1060, 30), at(1400, 200)] };
    expect(hold.move({ ...at(1400, 200), nativeEvent: late })).toBe(false);
    expect(told).toEqual([true, false]);
  });

  it("is a tap when the finger was up in time, though the page heard of it late", () => {
    hold.start(at(1000));
    vi.advanceTimersByTime(200);
    expect(hold.end(at(1080))).toBe(false);
    expect(told).toEqual([true, false]);
  });

  it("ends with what it was on", () => {
    hold.start(at(1000));
    hold.stop();
    vi.advanceTimersByTime(500);
    expect(told).toEqual([]);
  });
});
