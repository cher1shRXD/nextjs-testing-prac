/**
 * UserForm 컴포넌트
 *
 * 사용자 생성 폼입니다.
 * 사용자 인터랙션(입력, 제출)이 있으므로 @testing-library/user-event로 테스트합니다.
 */
"use client";

import { useState } from "react";
import type { User } from "@/lib/api";
import { isValidEmail } from "@/lib/format";

type UserFormProps = {
  onSubmit: (data: Omit<User, "id">) => Promise<void>;
};

type FormErrors = {
  name?: string;
  email?: string;
};

export function UserForm({ onSubmit }: UserFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<User["role"]>("user");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!name.trim()) errs.name = "이름을 입력해주세요";
    if (!email.trim()) errs.email = "이메일을 입력해주세요";
    else if (!isValidEmail(email)) errs.email = "올바른 이메일 형식이 아닙니다";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMessage("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit({ name, email, role });
      setSuccessMessage("사용자가 생성되었습니다.");
      setName("");
      setEmail("");
      setRole("user");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium">
            이름
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.name && (
            <p id="name-error" role="alert" className="mt-1 text-sm text-red-500">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            이메일
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1 text-sm text-red-500">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="role" className="block text-sm font-medium">
            역할
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as User["role"])}
            className="mt-1 w-full rounded border px-3 py-2"
          >
            <option value="user">일반 사용자</option>
            <option value="admin">관리자</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? "생성 중..." : "사용자 생성"}
        </button>

        {successMessage && (
          <p role="status" className="text-sm text-green-600">
            {successMessage}
          </p>
        )}
      </div>
    </form>
  );
}
