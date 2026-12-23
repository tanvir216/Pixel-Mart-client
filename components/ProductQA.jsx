"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { useAuth } from "./Providers";
import { Avatar, EmptyState } from "./ui";

export default function ProductQA({ product }) {
  const { user, sessionUser } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState({});
  const [busy, setBusy] = useState("");

  const canAnswer =
    user &&
    (user.role === "admin" || String(product.sellerId) === String(user._id));
  const isAdmin = user?.role === "admin";

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`/api/questions/product/${product._id}`, {
        auth: false,
      });
      setQuestions(Array.isArray(res.data) ? res.data : []);
    } catch (_) {
      // Endpoint may not be deployed yet — show the empty state quietly.
      setQuestions([]);
    }
  }, [product._id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) {
      toast.error("Please write your question first.");
      return;
    }
    setBusy("ask");
    try {
      await apiFetch("/api/questions", {
        method: "POST",
        body: { productId: product._id, question: question.trim() },
      });
      toast.success("Your question has been posted.");
      setQuestion("");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function handleAnswer(item) {
    const answer = (answers[item._id] || "").trim();
    if (!answer) {
      toast.error("Please write an answer first.");
      return;
    }
    setBusy(item._id);
    try {
      await apiFetch(`/api/questions/${item._id}/answer`, {
        method: "PATCH",
        body: { answer },
      });
      toast.success("Answer posted.");
      setAnswers((prev) => ({ ...prev, [item._id]: "" }));
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function handleDelete(item) {
    setBusy(item._id);
    try {
      await apiFetch(`/api/questions/${item._id}`, { method: "DELETE" });
      toast.success("Question deleted.");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <h2 className="pm-heading flex items-center gap-2 text-2xl font-bold">
          <MessageCircle size={24} className="text-violet-600" /> Questions
          &amp; Answers{" "}
          <span className="text-slate-400">({questions.length})</span>
        </h2>
        {questions.length ? (
          <div className="mt-6 space-y-4">
            {questions.map((item) => (
              <article key={item._id} className="pm-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={item.askerImage || item.userImage}
                      name={
                        item.askerName || item.userName || item.buyerName
                      }
                    />
                    <div>
                      <p className="font-semibold">
                        {item.askerName ||
                          item.userName ||
                          item.buyerName ||
                          "Buyer"}
                      </p>
                      <p className="text-sm text-slate-400">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={busy === item._id}
                      className="pm-btn pm-btn-ghost !px-3 !py-2 text-sm text-rose-600"
                      aria-label="Delete question"
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  )}
                </div>
                <p className="mt-4 font-medium leading-relaxed text-slate-800">
                  {item.question}
                </p>
                {item.answer ? (
                  <div className="mt-4 rounded-2xl bg-violet-50 px-4 py-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-violet-600">
                      Seller answer
                      {item.answeredAt
                        ? ` · ${formatDate(item.answeredAt)}`
                        : ""}
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {item.answer}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-400">
                    Waiting for the seller to answer.
                  </p>
                )}
                {canAnswer && !item.answer && (
                  <div className="mt-4 flex gap-2">
                    <input
                      className="pm-input"
                      placeholder="Write your answer..."
                      value={answers[item._id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [item._id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAnswer(item);
                        }
                      }}
                      aria-label="Your answer"
                    />
                    <button
                      type="button"
                      onClick={() => handleAnswer(item)}
                      disabled={busy === item._id}
                      className="pm-btn pm-btn-primary shrink-0"
                    >
                      <Send size={15} /> Answer
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No questions yet"
              message="Ask the seller anything about this product before you buy."
            />
          </div>
        )}
      </div>

      <div className="pm-card h-fit p-6">
        <h3 className="pm-heading text-lg font-bold">Ask a question</h3>
        {!sessionUser ? (
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            <Link
              href={`/login?callback=/products/${product._id}`}
              className="font-semibold text-violet-700 hover:underline"
            >
              Log in
            </Link>{" "}
            to ask the seller a question about this product.
          </p>
        ) : (
          <form onSubmit={handleAsk} className="mt-4 space-y-4">
            <div>
              <label className="pm-label" htmlFor="qa-question">
                Your question
              </label>
              <textarea
                id="qa-question"
                className="pm-input min-h-28"
                placeholder="e.g. Does this include the Figma source file?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={busy === "ask"}
              className="pm-btn pm-btn-primary w-full"
            >
              <Send size={16} />{" "}
              {busy === "ask" ? "Posting..." : "Post Question"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
