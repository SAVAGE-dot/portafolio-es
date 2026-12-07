/**
 * Structural data for the VOLTAGE showcase. Sentences live in the `Voltage`
 * message namespace. VOLTAGE and the V-One are fictional: every figure below
 * is an illustrative number for a concept, never a measured or certified one.
 */
export const voltageSections = [
  "chapters",
  "configure",
  "charge",
  "interest",
] as const;

export const voltageChapters = [
  { id: "aero", value: "0.19", unit: "Cd" },
  { id: "power", value: "560", unit: "kW" },
  { id: "cabin", value: "58", unit: "dB" },
  { id: "range", value: "720", unit: "km" },
] as const;
export type VoltageChapterId = (typeof voltageChapters)[number]["id"];

export const voltageFinishes = [
  { id: "onyx", hex: "#20242B" },
  { id: "arctic", hex: "#E3E8EC" },
  { id: "ember", hex: "#E0481D" },
  { id: "cobalt", hex: "#3257E6" },
] as const;
export type VoltageFinish = (typeof voltageFinishes)[number]["id"];

/** Links for the credit line of the 3D model shown in the configurator. */
export const voltageModelCredit = {
  license: "https://creativecommons.org/licenses/by/4.0/",
  source:
    "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept",
} as const;

export const voltageWheels = [
  { id: "aero", range: 720 },
  { id: "turbine", range: 700 },
] as const;
export type VoltageWheel = (typeof voltageWheels)[number]["id"];

export const voltageChargers = [
  { id: "home", kw: 11 },
  { id: "fast", kw: 150 },
  { id: "ultra", kw: 350 },
] as const;
export type VoltageCharger = (typeof voltageChargers)[number]["id"];

export const voltageInterests = ["updates", "preview", "press"] as const;
export type VoltageInterest = (typeof voltageInterests)[number];

/** Illustrative assumptions for the charge simulator. */
export const batteryKwh = 100;
export const chargeEfficiency = 0.9;
export const baseRangeKm = 720;

export type ChargeEstimate = {
  minutes: number;
  kwh: number;
  km: number;
};

/**
 * A constant-power estimate: it ignores the real charge curve, temperature and
 * taper, which is why the interface labels the result as illustrative.
 */
export function estimateCharge(input: {
  from: number;
  to: number;
  kw: number;
}): ChargeEstimate {
  const span = Math.max(0, input.to - input.from);
  const kwh = (span / 100) * batteryKwh;
  const hours = kwh / (input.kw * chargeEfficiency);
  return {
    minutes: Math.round(hours * 60),
    kwh: Math.round(kwh),
    km: Math.round((span / 100) * baseRangeKm),
  };
}

export function getFinish(id: VoltageFinish) {
  return (
    voltageFinishes.find((finish) => finish.id === id) ?? voltageFinishes[0]
  );
}
