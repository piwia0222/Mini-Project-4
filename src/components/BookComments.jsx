import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../api/books";
import { authHeaders, clearAccessToken, getAccessToken } from "../api/auth";

const MAX_LENGTH = 500;

export default function BookComments({ bookId }) {
  const bookPath = `/books/${encodeURIComponent(bookId)}`;
  const endpoint = `${API_URL}/${encodeURIComponent(bookId)}/comments`;
  const [token, setToken] = useState(getAccessToken);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadComments() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (response.status === 405 || response.status === 501) {
          throw new Error("이전 댓글을 불러올 수 없습니다.");
        }
        if (!response.ok) {
          throw new Error("댓글 목록을 불러오지 못했습니다.");
        }
        const loaded = await response.json();
        if (!Array.isArray(loaded)) {
          throw new Error("댓글 목록을 불러오지 못했습니다.");
        }
        if (!controller.signal.aborted) {
          setComments((current) => [
            ...current,
            ...loaded.filter((comment) => !current.some((item) => item.id === comment.id)),
          ]);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadComments();
    return () => controller.abort();
  }, [endpoint]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    async function loadCurrentUser() {
      try {
        const response = await fetch(new URL("/auth/me", API_URL), {
          headers: authHeaders(),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const user = await response.json();
        if (!controller.signal.aborted) setCurrentUserId(user.id);
      } catch {
        // The public comment list remains usable if the profile request fails.
      }
    }

    loadCurrentUser();
    return () => controller.abort();
  }, [token]);

  async function submitMutation(url, method, draft, onSuccess) {
    if (!token || submitting) return;
    if (draft !== null && (!draft.trim() || draft.length > MAX_LENGTH)) {
      setSubmitError("댓글을 1~500자로 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch(url, {
        method,
        headers: {
          ...(draft !== null && { "Content-Type": "application/json" }),
          ...authHeaders(),
        },
        body: draft === null ? undefined : JSON.stringify({ content: draft.trim() }),
      });
      if (response.status === 401) {
        if (getAccessToken() === token) {
          clearAccessToken();
        }
        setToken(null);
        setCurrentUserId(null);
        setEditing(null);
        throw new Error("댓글을 관리하려면 다시 로그인해 주세요.");
      }
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.errors?.content || error?.message || "댓글 요청을 처리하지 못했습니다.");
      }
      onSuccess(method === "DELETE" ? null : await response.json());
    } catch (error) {
      setSubmitError(error.message || "댓글 요청을 처리하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitMutation(endpoint, "POST", content, (saved) => {
      setComments((current) => [saved, ...current.filter((comment) => comment.id !== saved.id)]);
      setContent("");
    });
  }

  function commentUrl(commentId) {
    return new URL(`/comments/${encodeURIComponent(commentId)}`, API_URL);
  }

  function handleEdit(event) {
    event.preventDefault();
    const { id, content: draft } = editing;
    submitMutation(commentUrl(id), "PATCH", draft, (updated) => {
      setComments((current) => current.map((comment) => comment.id === id ? updated : comment));
      setEditing(null);
    });
  }

  function handleDelete(commentId) {
    if (!window.confirm("이 댓글을 삭제할까요?")) return;
    submitMutation(commentUrl(commentId), "DELETE", null, () => {
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      setEditing(null);
    });
  }

  return (
    <section className="card card-outline shadow-sm mt-4" aria-labelledby="comments-title">
      <div className="card-body p-4">
        <h2 id="comments-title" className="h5 mb-3">댓글</h2>

        {token ? (
          <form onSubmit={handleSubmit} className="mb-4">
            <label htmlFor="comment-content" className="form-label">댓글 내용</label>
            <textarea
              id="comment-content"
              className="form-control"
              rows={3}
              maxLength={MAX_LENGTH}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              aria-describedby="comment-length"
              disabled={submitting}
              required
            />
            <div className="d-flex align-items-center justify-content-between gap-2 mt-2">
              <span id="comment-length" className="small text-body-secondary">
                {content.length} / {MAX_LENGTH}
              </span>
              <button type="submit" className="btn btn-primary" disabled={submitting || !content.trim()}>
                {submitting ? "등록 중…" : "댓글 등록"}
              </button>
            </div>
          </form>
        ) : (
          <p>
            <Link to="/auth/login" state={{ returnTo: bookPath }}>로그인</Link>하면 댓글을 작성할 수 있습니다.
          </p>
        )}

        {submitError && <p className="alert alert-danger" role="alert">{submitError}</p>}
        {loading && <p role="status" className="text-body-secondary">댓글을 불러오는 중입니다.</p>}
        {loadError && <p className="small text-body-secondary" role="status">{loadError}</p>}
        {!loading && !loadError && comments.length === 0 && (
          <p className="text-body-secondary mb-0">아직 댓글이 없습니다.</p>
        )}
        {comments.length > 0 && (
          <ul className="list-group list-group-flush">
            {comments.map((comment) => (
              <li key={comment.id} className="list-group-item px-0">
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <strong>{comment.writer.nickname}</strong>
                  {comment.createdAt && (
                    <time className="small text-body-secondary" dateTime={comment.createdAt}>
                      {new Date(comment.createdAt).toLocaleString("ko-KR")}
                    </time>
                  )}
                </div>
                {token && editing?.id === comment.id ? (
                  <form onSubmit={handleEdit} className="mt-2">
                    <label htmlFor="edit-comment-content" className="form-label">댓글 수정 내용</label>
                    <textarea
                      id="edit-comment-content"
                      className="form-control"
                      rows={3}
                      value={editing.content}
                      maxLength={MAX_LENGTH}
                      onChange={(event) => setEditing({ id: comment.id, content: event.target.value })}
                      disabled={submitting}
                      required
                    />
                    <div className="d-flex gap-2 mt-2">
                      <button className="btn btn-primary btn-sm" type="submit" disabled={submitting || !editing.content.trim()}>
                        수정 저장
                      </button>
                      <button className="btn btn-outline-secondary btn-sm" type="button" disabled={submitting} onClick={() => setEditing(null)}>
                        취소
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="mt-1 mb-0" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                      {comment.content}
                    </p>
                    {token && currentUserId === comment.writer.id && (
                      <div className="d-flex gap-2 mt-2">
                        <button className="btn btn-outline-primary btn-sm" type="button" disabled={loading || submitting} onClick={() => {
                          setSubmitError("");
                          setEditing({ id: comment.id, content: comment.content });
                        }}>
                          댓글 수정
                        </button>
                        <button className="btn btn-outline-danger btn-sm" type="button" disabled={loading || submitting} onClick={() => handleDelete(comment.id)}>
                          댓글 삭제
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
