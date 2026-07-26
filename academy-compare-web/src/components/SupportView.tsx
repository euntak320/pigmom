"use client";

import { useState } from "react";
import { createInquiry } from "@/lib/api";
import type { Inquiry, InquiryCategory } from "@/lib/types";
import styles from "./SupportView.module.css";

const FAQS = [
  {
    q: "학원 정보는 어디서 가져오나요?",
    a: "수강료·정원·강사 수 등 모든 정량 정보는 교육부 학원정보공시(NEIS, open.neis.go.kr)에 학원이 직접 공시한 자료를 기반으로 합니다. 다니GO가 임의로 만들거나 수정하는 숫자는 없습니다.",
  },
  {
    q: "학원 순위나 추천은 왜 없나요?",
    a: "다니GO는 순위를 매기거나 특정 학원을 추천하지 않는 것을 원칙으로 합니다. 광고비가 노출 순서에 영향을 주지 않으며, 정렬 기준은 공시된 수치뿐입니다. 판단에 필요한 정보를 있는 그대로 보여드리는 것이 다니GO의 역할이라고 생각합니다.",
  },
  {
    q: "공시된 수강료가 실제와 달라요.",
    a: "공시 자료 특성상 학원이 공시한 시점과 실제 운영 사이에 시차가 있을 수 있습니다. 아래 문의 폼에서 \"정보 정정 요청\"으로 알려주시면 확인 후 반영하겠습니다. 수강 결정 전에는 해당 학원이나 관할 교육청에 최신 정보를 확인해 주세요.",
  },
  {
    q: "리뷰는 누구나 쓸 수 있나요?",
    a: "네. 학원 상세 페이지에서 로그인 없이 닉네임만으로 후기를 남길 수 있습니다. 다만 사실과 다른 내용으로 학원의 명예를 훼손하거나 광고성 내용을 담은 후기는 이용약관에 따라 제재될 수 있습니다.",
  },
  {
    q: "이용 요금이 있나요?",
    a: "아니요, 다니GO의 모든 기능(학원 찾기, 비교, 수강료 시세, 후기)은 무료입니다.",
  },
];

const CATEGORY_OPTIONS: { value: InquiryCategory; label: string }[] = [
  { value: "correction", label: "정보 정정 요청" },
  { value: "general", label: "일반 문의" },
  { value: "partnership", label: "제휴 문의" },
];

export default function SupportView() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [category, setCategory] = useState<InquiryCategory>("correction");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Inquiry | null>(null);
  const [error, setError] = useState(false);

  const canSubmit = title.trim().length > 0 && body.trim().length > 0 && !submitting;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(false);
    createInquiry({ category, title: title.trim(), body: body.trim(), email: email.trim() })
      .then((inquiry) => {
        setDone(inquiry);
        setTitle("");
        setBody("");
        setEmail("");
      })
      .catch(() => setError(true))
      .finally(() => setSubmitting(false));
  };

  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.title}>자주 묻는 질문</h1>

      <ul className={styles.faqList}>
        {FAQS.map((faq, i) => (
          <li key={faq.q} className={styles.faqItem}>
            <button
              type="button"
              className={styles.faqQ}
              aria-expanded={openIndex === i}
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <span className={styles.faqQMark}>Q</span>
              {faq.q}
              <span className={`${styles.faqArrow} ${openIndex === i ? styles.faqArrowOpen : ""}`}>
                ▾
              </span>
            </button>
            {openIndex === i && <p className={styles.faqA}>{faq.a}</p>}
          </li>
        ))}
      </ul>

      <section className={styles.formSection}>
        <h2 className={styles.formTitle}>문의하기</h2>
        <p className={styles.formSub}>
          정보 정정 요청, 서비스 이용 문의, 제휴 제안 모두 환영합니다. 로그인
          상태로 접수하면 마이페이지에서 처리 상태를 확인할 수 있어요.
        </p>

        {done && (
          <p className={styles.doneBox} role="status">
            문의가 접수되었습니다 (접수번호 {done.id}번). 확인 후 처리 상태를
            업데이트할게요.
          </p>
        )}

        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.categoryRow}>
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`${styles.categoryBtn} ${category === opt.value ? styles.categoryOn : ""}`}
                onClick={() => setCategory(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            className={styles.input}
            placeholder="제목"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className={styles.textarea}
            placeholder={
              category === "correction"
                ? "어느 학원의 어떤 정보가 실제와 다른지 알려주세요."
                : "문의 내용을 자유롭게 적어주세요."
            }
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <input
            type="email"
            className={styles.input}
            placeholder="답변받을 이메일 (선택)"
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && (
            <p className={styles.error} role="alert">
              접수에 실패했습니다. 잠시 후 다시 시도해 주세요.
            </p>
          )}
          <button type="submit" className={styles.submit} disabled={!canSubmit}>
            {submitting ? "접수 중…" : "문의 접수"}
          </button>
        </form>
      </section>
    </div>
  );
}
