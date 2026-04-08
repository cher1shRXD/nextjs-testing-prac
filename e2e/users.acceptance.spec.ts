/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 인수 테스트 (Acceptance Test) — 사용자 스토리 기반
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 인수 테스트는 비즈니스 관점의 "사용자 스토리"를 검증합니다.
 *
 * 형식: "As a [역할], I want to [행동], so that [목적]"
 *
 * 시스템 테스트와의 차이:
 * - 시스템 테스트: "버튼을 클릭하면 API가 호출된다" (기술적)
 * - 인수 테스트: "관리자가 새 직원을 등록할 수 있다" (비즈니스)
 *
 * 실무에서는 기획자/QA가 이 테스트 시나리오를 작성하고
 * 개발자가 구현하는 경우도 있습니다. (BDD 방식)
 */

import { test, expect } from "@playwright/test";

/**
 * 사용자 스토리 #1:
 * "관리자로서, 새 사용자를 시스템에 등록하고 싶다.
 *  그래서 팀원이 서비스에 접근할 수 있게 하고 싶다."
 */
test.describe("사용자 스토리: 새 사용자 등록", () => {
  test("관리자가 유효한 정보로 새 사용자를 성공적으로 등록할 수 있다", async ({
    page,
  }) => {
    // Given: 관리자가 사용자 관리 페이지에 있다
    await page.goto("/users");
    await page.waitForSelector("[data-testid='user-card']");

    const initialCount = await page.getByTestId("user-card").count();

    // When: 사용자 등록 폼에 정보를 입력하고 제출한다
    await page.getByLabel("이름").fill("홍길동");
    await page.getByLabel("이메일").fill("hong@example.com");
    await page.getByLabel("역할").selectOption("user");
    await page.getByRole("button", { name: "사용자 생성" }).click();

    // Then: 성공 메시지가 표시된다
    await expect(page.getByRole("status")).toContainText("생성되었습니다");

    // And: 새 사용자가 목록에 나타난다
    await expect(page.getByTestId("user-card")).toHaveCount(initialCount + 1);
    await expect(page.getByText("홍길동")).toBeVisible();
  });

  test("관리자가 이메일 없이 등록을 시도하면 안내 메시지를 받는다", async ({
    page,
  }) => {
    // Given: 관리자가 사용자 관리 페이지에 있다
    await page.goto("/users");

    // When: 이메일 없이 폼을 제출하려 한다
    await page.getByLabel("이름").fill("홍길동");
    // 이메일 입력하지 않음
    await page.getByRole("button", { name: "사용자 생성" }).click();

    // Then: 이메일 필드에 에러 안내가 표시된다
    await expect(page.getByRole("alert")).toContainText("이메일");

    // And: 사용자 목록은 변경되지 않는다 (폼 제출 안 됨)
    // onSubmit이 호출되지 않았어야 함 (목록 변화 없음)
  });
});

/**
 * 사용자 스토리 #2:
 * "관리자로서, 퇴사한 직원의 계정을 삭제하고 싶다.
 *  그래서 불필요한 접근을 차단하고 싶다."
 */
test.describe("사용자 스토리: 사용자 삭제", () => {
  test("관리자가 사용자를 삭제하면 목록에서 즉시 제거된다", async ({ page }) => {
    // Given: 사용자 목록이 표시되어 있다
    await page.goto("/users");
    await page.waitForSelector("[data-testid='user-card']");
    const initialCount = await page.getByTestId("user-card").count();

    // When: 특정 사용자의 삭제 버튼을 클릭한다
    const targetCard = page.getByTestId("user-card").filter({ hasText: "이영희" });
    await targetCard.getByRole("button", { name: /삭제/ }).click();

    // Then: 해당 사용자가 목록에서 사라진다
    await expect(page.getByText("이영희")).not.toBeVisible();
    await expect(page.getByTestId("user-card")).toHaveCount(initialCount - 1);
  });
});

/**
 * 사용자 스토리 #3 (네트워크 오류 시나리오):
 * "사용자로서, 네트워크 오류가 발생해도 적절한 안내를 받고 싶다.
 *  그래서 무엇이 잘못됐는지 알 수 있어야 한다."
 */
test.describe("사용자 스토리: 오류 처리", () => {
  test("API 서버 장애 시 사용자에게 오류 메시지를 표시한다", async ({
    page,
  }) => {
    // Given: API 서버가 응답하지 않는 상황을 시뮬레이션
    await page.route("/api/users", (route) => {
      route.fulfill({ status: 500, body: "Internal Server Error" });
    });

    // When: 사용자 관리 페이지에 접속한다
    await page.goto("/users");

    // Then: 오류 메시지가 표시된다
    await expect(page.getByRole("alert")).toContainText("오류");
  });
});
