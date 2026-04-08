/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 시스템 테스트 (System Test) — 사용자 관리 페이지
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 시스템 테스트는:
 * - 실제 브라우저 + 실제 서버를 사용
 * - 페이지 로딩, API 연동, UI 업데이트를 종합적으로 검증
 * - 기술적 동작에 초점 (사용자 스토리보다는 기능 단위)
 *
 * Jest 테스트와의 차이:
 * - 실제 네트워크 요청 발생
 * - 실제 렌더링 (JS 실행, CSS 적용)
 * - 브라우저 API 사용 가능 (localStorage, 쿠키 등)
 */

import { test, expect } from "@playwright/test";

test.describe("사용자 관리 시스템", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/users");
  });

  test("페이지가 정상적으로 로드되어야 한다", async ({ page }) => {
    // 페이지 타이틀 확인
    await expect(page).toHaveTitle(/사용자/);

    // 헤딩이 있어야 한다
    await expect(page.getByRole("heading", { name: "사용자 관리" })).toBeVisible();
  });

  test("사용자 목록이 API에서 로드되어 표시되어야 한다", async ({ page }) => {
    // 로딩 스피너가 사라질 때까지 대기
    await expect(page.getByTestId("loading-spinner")).not.toBeVisible();

    // 사용자 카드들이 표시되어야 한다
    const userCards = page.getByTestId("user-card");
    await expect(userCards).toHaveCount(3); // 초기 데이터 3명
  });

  test("사용자 카드에 이름, 이메일, 역할이 표시되어야 한다", async ({ page }) => {
    await page.waitForSelector("[data-testid='user-card']");

    const firstCard = page.getByTestId("user-card").first();
    await expect(firstCard.getByText("김철수")).toBeVisible();
    await expect(firstCard.getByText("kim@example.com")).toBeVisible();
    await expect(firstCard.getByTestId("user-role")).toHaveText("admin");
  });

  test("삭제 버튼 클릭 시 사용자가 목록에서 제거되어야 한다", async ({ page }) => {
    await page.waitForSelector("[data-testid='user-card']");

    const initialCount = await page.getByTestId("user-card").count();

    // 첫 번째 사용자의 삭제 버튼 클릭
    await page.getByRole("button", { name: /삭제/ }).first().click();

    // 사용자 수가 1 감소해야 한다
    await expect(page.getByTestId("user-card")).toHaveCount(initialCount - 1);
  });
});
