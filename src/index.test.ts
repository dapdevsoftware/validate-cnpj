import { describe, expect, test } from "bun:test";
import { validate, format, parse, clean, generateDigits, isAlphanumeric } from "./index";

describe("validate", () => {
  test("valid numeric CNPJs", () => {
    expect(validate("11222333000181")).toBe(true);
    expect(validate("11.222.333/0001-81")).toBe(true);
    expect(validate("00000000000191")).toBe(true); // Banco do Brasil
  });

  test("invalid CNPJs", () => {
    expect(validate("00000000000000")).toBe(false);
    expect(validate("11111111111111")).toBe(false);
    expect(validate("12345678901234")).toBe(false);
    expect(validate("")).toBe(false);
    expect(validate("123")).toBe(false);
  });

  test("valid alphanumeric CNPJs", () => {
    // Generate a valid one using generateDigits
    const base = "12ABC3450001";
    const digits = generateDigits(base);
    expect(validate(base + digits)).toBe(true);
  });

  test("rejects non-numeric check digits", () => {
    expect(validate("12ABC345000AAA")).toBe(false);
  });
});

describe("format", () => {
  test("formats 14-char CNPJ", () => {
    expect(format("11222333000181")).toBe("11.222.333/0001-81");
  });

  test("returns input if wrong length", () => {
    expect(format("123")).toBe("123");
  });
});

describe("parse", () => {
  test("parses CNPJ components", () => {
    expect(parse("11222333000181")).toEqual({
      root: "11222333",
      branch: "0001",
      digits: "81",
    });
  });

  test("returns null for invalid length", () => {
    expect(parse("123")).toBeNull();
  });
});

describe("clean", () => {
  test("strips formatting", () => {
    expect(clean("11.222.333/0001-81")).toBe("11222333000181");
  });

  test("uppercases letters", () => {
    expect(clean("12abc345000100")).toBe("12ABC345000100");
  });
});

describe("generateDigits", () => {
  test("generates correct digits for known CNPJ", () => {
    expect(generateDigits("112223330001")).toBe("81");
  });

  test("throws on wrong length", () => {
    expect(() => generateDigits("123")).toThrow();
  });
});

describe("isAlphanumeric", () => {
  test("detects numeric CNPJ", () => {
    expect(isAlphanumeric("11222333000181")).toBe(false);
  });

  test("detects alphanumeric CNPJ", () => {
    const base = "12ABC3450001";
    const digits = generateDigits(base);
    expect(isAlphanumeric(base + digits)).toBe(true);
  });
});
