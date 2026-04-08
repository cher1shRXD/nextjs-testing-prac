/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 단위 테스트 (Unit Test) — 순수 함수 테스트
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 특징:
 * - 빠름 (밀리초 단위)
 * - 외부 의존성(API, DB, 파일시스템) 없음
 * - 실패 원인이 명확함 → 디버깅 쉬움
 *
 * 언제 쓰나?
 * - 비즈니스 로직이 담긴 유틸리티 함수
 * - 데이터 변환/포맷 함수
 * - 유효성 검사 함수
 */

import {
  formatCurrency,
  isValidEmail,
  toSlug,
  formatDate,
} from "@/lib/format";

// describe: 관련 테스트를 그룹으로 묶습니다.
// 실무에서는 함수/클래스 단위로 묶는 것이 일반적입니다.
describe("formatCurrency", () => {
  // it(또는 test): 하나의 테스트 케이스
  // 이름은 "~해야 한다(should)" 또는 "~일 때 ~를 반환한다" 형식으로 씁니다.
  it("양수 금액을 원화 형식으로 포맷해야 한다", () => {
    // Arrange(준비) → Act(실행) → Assert(검증) 패턴
    const result = formatCurrency(10000);
    expect(result).toBe("₩10,000");
  });

  it("0을 포맷할 수 있어야 한다", () => {
    expect(formatCurrency(0)).toBe("₩0");
  });

  it("큰 숫자에 천 단위 구분자를 추가해야 한다", () => {
    expect(formatCurrency(1234567)).toBe("₩1,234,567");
  });
});

describe("isValidEmail", () => {
  // 유효한 케이스들
  it.each([
    "test@example.com",
    "user.name+tag@domain.co.kr",
    "admin@subdomain.example.org",
  ])('"%s"은 유효한 이메일이어야 한다', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  // 무효한 케이스들 — 엣지 케이스를 꼭 테스트하세요!
  it.each([
    ["빈 문자열", ""],
    ["@ 없음", "notanemail"],
    ["도메인 없음", "user@"],
    ["공백 포함", "user @example.com"],
    ["점으로 시작하는 도메인", "user@.com"],
  ])('%s: "%s"은 유효하지 않은 이메일이어야 한다', (_, email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe("toSlug", () => {
  it("공백을 하이픈으로 바꿔야 한다", () => {
    expect(toSlug("Hello World")).toBe("hello-world");
  });

  it("특수문자를 제거해야 한다", () => {
    expect(toSlug("Hello, World!")).toBe("hello-world");
  });

  it("앞뒤 공백을 제거해야 한다", () => {
    expect(toSlug("  Hello  ")).toBe("hello");
  });

  it("대문자를 소문자로 변환해야 한다", () => {
    expect(toSlug("UPPERCASE")).toBe("uppercase");
  });
});

describe("formatDate", () => {
  it("날짜를 한국어 형식으로 포맷해야 한다", () => {
    // 특정 날짜를 고정해서 테스트 — "현재 시간"에 의존하지 않도록!
    const date = new Date("2024-01-15");
    const result = formatDate(date);
    // 결과가 연도, 월, 일을 포함하는지 확인
    expect(result).toContain("2024");
    expect(result).toContain("1");
    expect(result).toContain("15");
  });
});
