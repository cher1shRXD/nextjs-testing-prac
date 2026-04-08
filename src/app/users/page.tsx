/**
 * /users 페이지
 *
 * 시스템 테스트 & 인수 테스트의 테스트 대상 페이지입니다.
 * 실제 앱처럼 API 연동, 상태 관리, 사용자 인터랙션을 모두 포함합니다.
 */
"use client";

import { useState } from "react";
import { UserCard } from "@/components/UserCard";
import { UserForm } from "@/components/UserForm";
import { useUsers } from "@/hooks/useUsers";
import { createUser } from "@/lib/api";
import type { User } from "@/lib/api";

export default function UsersPage() {
  const { users, isLoading, error, refetch } = useUsers();
  const [localUsers, setLocalUsers] = useState<User[] | null>(null);

  // localUsers가 있으면 그걸 사용 (낙관적 업데이트용), 없으면 서버 데이터 사용
  const displayUsers = localUsers ?? users;

  async function handleCreateUser(data: Omit<User, "id">) {
    const newUser = await createUser(data);
    setLocalUsers([...(localUsers ?? users), newUser]);
  }

  function handleDeleteUser(id: number) {
    setLocalUsers((localUsers ?? users).filter((u) => u.id !== id));
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">사용자 관리</h1>

      <section className="mb-8" aria-label="사용자 등록">
        <h2 className="mb-4 text-lg font-semibold">새 사용자 등록</h2>
        <UserForm onSubmit={handleCreateUser} />
      </section>

      <section aria-label="사용자 목록">
        <h2 className="mb-4 text-lg font-semibold">
          사용자 목록{" "}
          <span className="text-sm font-normal text-gray-500">
            ({displayUsers.length}명)
          </span>
        </h2>

        {isLoading && (
          <div data-testid="loading-spinner" className="text-center py-8 text-gray-500">
            로딩 중...
          </div>
        )}

        {error && (
          <div role="alert" className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
            오류가 발생했습니다: {error}
          </div>
        )}

        {!isLoading && !error && (
          <div className="space-y-3">
            {displayUsers.length === 0 ? (
              <p className="text-center text-gray-500">등록된 사용자가 없습니다.</p>
            ) : (
              displayUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onDelete={handleDeleteUser}
                />
              ))
            )}
          </div>
        )}

        <button
          onClick={refetch}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          새로고침
        </button>
      </section>
    </main>
  );
}
