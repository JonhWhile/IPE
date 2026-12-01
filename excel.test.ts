import { describe, expect, it } from "vitest";
import { analyzeRows, exportFileName, normalizeHeader, validateImportFile, MAX_IMPORT_BYTES } from "@/utils/excel";

describe("validateImportFile", () => {
  it("aceita .xlsx", () => expect(validateImportFile({ name: "alunos.XLSX", size: 1000 })).toBeNull());
  it("recusa outras extensões", () => expect(validateImportFile({ name: "alunos.csv", size: 1000 })).toMatch(/xlsx/));
  it("recusa arquivo vazio", () => expect(validateImportFile({ name: "a.xlsx", size: 0 })).toMatch(/vazio/));
  it("recusa arquivo grande", () => expect(validateImportFile({ name: "a.xlsx", size: MAX_IMPORT_BYTES + 1 })).toMatch(/2 MB/));
});

describe("normalizeHeader", () => {
  it("remove acentos e espaços", () => {
    expect(normalizeHeader(" Matrícula ")).toBe("matricula");
    expect(normalizeHeader("Data Nascimento")).toBe("data_nascimento");
  });
});

describe("analyzeRows", () => {
  const ok = { matricula: "1", nome: "Ana Souza", data_nascimento: "15/03/2016" };

  it("detecta colunas ausentes", () => {
    expect(analyzeRows([{ nome: "Ana" }], new Set()).headerError).toMatch(/matricula/);
  });
  it("recusa planilha vazia", () => expect(analyzeRows([], new Set()).headerError).toBeTruthy());
  it("classifica novos e existentes", () => {
    const r = analyzeRows([ok, { ...ok, matricula: "2", nome: "Bia Lima" }], new Set(["2"])).rows;
    expect(r.map((x) => x.state)).toEqual(["new", "update"]);
    expect(r[0].birth_date).toBe("2016-03-15");
  });
  it("marca campos obrigatórios e datas inválidas", () => {
    const r = analyzeRows(
      [{ ...ok, matricula: "" }, { ...ok, matricula: "3", nome: "" }, { ...ok, matricula: "4", data_nascimento: "31/02/2016" }],
      new Set(),
    ).rows;
    expect(r.map((x) => x.state)).toEqual(["error", "error", "error"]);
  });
  it("detecta matrícula repetida na planilha", () => {
    const r = analyzeRows([ok, { ...ok, nome: "Outra Pessoa" }], new Set()).rows;
    expect(r[1].state).toBe("error");
    expect(r[1].error).toMatch(/linha 2/);
  });
  it("aceita data de nascimento vazia", () => {
    expect(analyzeRows([{ ...ok, data_nascimento: "" }], new Set()).rows[0].state).toBe("new");
  });
  it("converte matrícula numérica", () => {
    expect(analyzeRows([{ ...ok, matricula: 2026001 }], new Set()).rows[0].registration).toBe("2026001");
  });
});

describe("exportFileName", () => {
  it("segue o padrão pedido", () => {
    expect(exportFileName("2026-11-01", "2026-11-30")).toBe("frequencia_01-11-2026_30-11-2026.xlsx");
  });
});
