/**
 * 포맷 유틸리티 함수들
 *
 * 이런 "순수 함수"(pure function)는 단위 테스트하기 가장 쉽습니다.
 * - 입력이 같으면 항상 같은 출력
 * - 외부 상태(DB, API, 전역변수)에 의존하지 않음
 */

/**
 * 숫자를 한국 원화 형식으로 포맷
 * @example formatCurrency(10000) → "₩10,000"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
  }).format(amount);
}

/**
 * 이메일 주소 유효성 검사
 * @example isValidEmail("test@example.com") → true
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 문자열을 slug 형식으로 변환
 * @example toSlug("Hello World") → "hello-world"
 */
export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

/**
 * 날짜를 "YYYY년 MM월 DD일" 형식으로 포맷
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
