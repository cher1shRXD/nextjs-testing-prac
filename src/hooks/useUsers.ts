/**
 * useUsers 커스텀 훅
 *
 * 사용자 목록을 fetch하고 상태를 관리합니다.
 * 훅 테스트는 @testing-library/react의 renderHook을 사용합니다.
 */
"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchUsers, type User } from "@/lib/api";

type UseUsersState = {
  users: User[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
};

export function useUsers(): UseUsersState {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { users, isLoading, error, refetch: load };
}
