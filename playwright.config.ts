/**
 * Playwright 설정 파일
 *
 * 시스템 테스트 & 인수 테스트(E2E)에 사용합니다.
 * 실제 브라우저에서 실제 서버를 대상으로 테스트합니다.
 */

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  // E2E 테스트 파일 위치
  testDir: "./e2e",

  // 실패 시 재시도 횟수 (CI에서는 2회, 로컬에서는 0회)
  retries: process.env.CI ? 2 : 0,

  // 병렬 실행 (CI에서는 단일 worker)
  workers: process.env.CI ? 1 : undefined,

  // 리포터 설정
  reporter: [
    ["html"],        // HTML 리포트 생성
    ["list"],        // 터미널 출력
  ],

  use: {
    // 테스트 대상 URL (Next.js 개발 서버)
    baseURL: "http://localhost:3000",

    // 실패 시 스크린샷 자동 저장
    screenshot: "only-on-failure",

    // 실패 시 trace 저장 (디버깅용)
    trace: "on-first-retry",
  },

  // 테스트 실행 전 Next.js 서버 자동 시작
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },

  // 테스트할 브라우저 목록
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    // 모바일 테스트
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],
});
