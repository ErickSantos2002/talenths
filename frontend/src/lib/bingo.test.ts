import { describe, expect, it } from "vitest";
import { bingoCardLabel, bingoColumnRanges } from "./bingo";

describe("bingoColumnRanges", () => {
  it("divide o monte 99 por dezena", () => {
    expect(bingoColumnRanges(99)[0]).toEqual([1, 9]);
    expect(bingoColumnRanges(99)[1]).toEqual([10, 19]);
    expect(bingoColumnRanges(99)[9]).toEqual([90, 99]);
  });

  it("mantém a divisão por décimos nos outros montes", () => {
    expect(bingoColumnRanges(30)[1]).toEqual([4, 6]);
    expect(bingoColumnRanges(120)[9]).toEqual([109, 120]);
  });
});

describe("bingoCardLabel", () => {
  it("mostra o número da cartela no modo numerado", () => {
    expect(bingoCardLabel({ card_number: 20, user_name: null })).toBe("Cartela 20");
  });

  it("mostra o nome no modo por pessoa", () => {
    expect(bingoCardLabel({ card_number: null, user_name: "Ana" })).toBe("Ana");
    expect(bingoCardLabel({})).toBe("—");
  });
});
