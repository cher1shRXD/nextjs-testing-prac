/**
 * Jest 설정 파일
 *
 * Next.js 프로젝트에서 Jest를 사용하기 위한 설정입니다.
 *
 * - testEnvironment: "jsdom" → 브라우저 환경을 시뮬레이션 (DOM API 사용 가능)
 * - moduleNameMapper: CSS 모듈, 이미지 등 Jest가 처리 못하는 파일을 mock
 * - setupFilesAfterFramework: 각 테스트 파일 실행 전 공통 설정 (jest-dom 매처 등록)
 */
import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Next.js 앱의 루트 경로 (next.config.ts, .env 파일을 읽기 위해 필요)
  dir: "./",
});

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",

  // jest-dom의 커스텀 매처를 전역으로 등록
  // (예: expect(element).toBeInTheDocument())
  setupFilesAfterFramework: ["<rootDir>/jest.setup.ts"],

  // 테스트 파일 위치 규칙
  // __tests__ 폴더 또는 .test.ts(x), .spec.ts(x) 파일
  testMatch: [
    "**/__tests__/**/*.[jt]s?(x)",
    "**/?(*.)+(spec|test).[jt]s?(x)",
  ],

  // E2E 테스트는 Jest가 아닌 Playwright가 담당하므로 제외
  testPathIgnorePatterns: [
    "<rootDir>/node_modules/",
    "<rootDir>/.next/",
    "<rootDir>/e2e/",
  ],

  // 커버리지 수집 대상
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/*.stories.tsx",
  ],
};

export default createJestConfig(config);
