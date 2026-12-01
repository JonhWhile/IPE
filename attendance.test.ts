import { describe, expect, it } from "vitest";
import { countStatuses, groupSessions, presenceRate } from "@/utils/attendance";
import { formatDateBR, parseFlexibleDate } from "@/utils/dates";
import type { ReportRow } from "@/types";

const row = (sessionId: string, status: "present" | "absent", date = "2026-11-10"): ReportRow => ({
  sessionId, date, classId: "c1", className: "1º Grupo", studentId: Math.random().toString(), studentName: "X", registration: "1", status, responsible: "Ana",
});

describe("frequência", () => {
  it("conta presentes e ausentes", () => {
    expect(countStatuses(["present", "present", "absent"])).toEqual({ present: 2, absent: 1, total: 3 });
  });
  it("calcula a taxa sem dividir por zero", () => {
    expect(presenceRate({ present: 0, absent: 0, total: 0 })).toBe(0);
    expect(presenceRate({ present: 28, absent: 2, total: 30 })).toBe(93.3);
  });
  it("agrupa registros por chamada, mais recentes primeiro", () => {
    const s = groupSessions([row("a", "present"), row("a", "absent"), row("b", "present", "2026-11-12")]);
    expect(s.map((x) => x.sessionId)).toEqual(["b", "a"]);
    expect(s[1]).toMatchObject({ present: 1, absent: 1 });
  });
});

describe("datas", () => {
  it("lê dd/mm/aaaa e aaaa-mm-dd", () => {
    expect(parseFlexibleDate("05/01/2016")).toBe("2016-01-05");
    expect(parseFlexibleDate("2016-01-05")).toBe("2016-01-05");
  });
  it("rejeita datas inexistentes", () => {
    expect(parseFlexibleDate("31/04/2016")).toBeNull();
    expect(parseFlexibleDate("abc")).toBeNull();
  });
  it("formata em português", () => expect(formatDateBR("2026-11-30")).toBe("30/11/2026"));
});
