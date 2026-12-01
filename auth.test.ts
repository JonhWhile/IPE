import { describe, expect, it } from "vitest";
import { validatePassword } from "@/lib/auth/password-policy";
import { isValidOtpCode, isValidSchoolLogin, normalizeSchoolLogin } from "@/lib/auth/school-login";
import { can } from "@/lib/auth/permissions";
import { toFriendlyError } from "@/utils/errors";

describe("senha", () => {
  it("exige exatamente 6 números", () => {
    expect(validatePassword("123456")).toBeNull();
    for (const bad of ["12345", "1234567", "abc123", "12 456", ""]) expect(validatePassword(bad)).not.toBeNull();
  });
});

describe("login da escola e código", () => {
  it("normaliza e valida", () => {
    expect(normalizeSchoolLogin(" EMPIS ")).toBe("empis");
    expect(isValidSchoolLogin("empis")).toBe(true);
    expect(isValidSchoolLogin("a b")).toBe(false);
  });
  it("código tem 6 dígitos", () => {
    expect(isValidOtpCode("012345")).toBe(true);
    expect(isValidOtpCode("12345")).toBe(false);
    expect(isValidOtpCode("12345a")).toBe(false);
  });
});

describe("permissões por perfil", () => {
  it("admin e coordenador gerenciam turmas e alunos", () => {
    for (const r of ["admin", "coordenador"] as const) {
      expect(can(r, "classes:write")).toBe(true);
      expect(can(r, "students:import")).toBe(true);
    }
  });
  it("funcionário só faz chamada e consulta", () => {
    expect(can("funcionario", "attendance:take")).toBe(true);
    expect(can("funcionario", "reports:read")).toBe(true);
    expect(can("funcionario", "classes:write")).toBe(false);
    expect(can("funcionario", "students:write")).toBe(false);
  });
  it("só admin gerencia configurações; sem perfil nada é permitido", () => {
    expect(can("coordenador", "settings:manage")).toBe(false);
    expect(can(null, "attendance:take")).toBe(false);
  });
});

describe("erros amigáveis", () => {
  it("não expõe mensagens técnicas", () => {
    expect(toFriendlyError({ code: "42501", message: "new row violates row-level security policy" }).kind).toBe("unauthorized");
    expect(toFriendlyError({ code: "23505", message: 'duplicate key "students_school_id_registration_key"' }).message).toMatch(/matrícula/);
    expect(toFriendlyError({ message: "boom: SELECT * FROM secrets" }).message).not.toMatch(/SELECT/);
    expect(toFriendlyError({ status: 401, message: "JWT expired" }).kind).toBe("session_expired");
  });
});
