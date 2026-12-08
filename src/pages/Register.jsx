import { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_URL } from '../api/books';
import { setAccessToken } from '../api/auth';

export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [nickname, setNickname] = useState("");
	const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    // alert() 대신 쓰는 자체 팝업. done이 true면 팝업을 닫을 때 로그인 화면으로 이동
    const [notice, setNotice] = useState({ text: "", done: false });
    const noticeDialog = useRef(null);

    function showNotice(text, done = false) {
		setNotice({ text, done });
		noticeDialog.current?.showModal();
	}

    // 입력 이벤트 핸들러
	function handleEmailChange(event) {
		setEmail(event.target.value);
	}
	function handlePasswordChange(event) {
		setPassword(event.target.value);
	}
	function handleNicknameChange(event) {
		setNickname(event.target.value);
	}

    const handleRegister = async(event) => {
        event.preventDefault();

        if(!email.trim() || !password.trim() || !nickname.trim()) {
			showNotice("⚠️ 회원가입에 필요한 정보를 모두 입력해 주세요.");
			return;
		}

        if (submitting) return;

        setSubmitting(true);

		try {
			const url = new URL("/auth/signup", API_URL);
			const response = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ 
                    email: email.trim(), 
                    password,
                    nickname
                }),
			});
			if (!response.ok) {
				const error = await response.json().catch(() => null);
				throw new Error(error?.message || `⚠️ 회원가입에 실패했습니다.\n(사유: HTTP ${response.status})`);
			}

			const data = await response.json();
			showNotice("✅ 회원가입에 성공했습니다.", true);
		} catch (err) {
			showNotice(`⚠️ 회원가입에 실패했습니다.\n(사유: ${err.message}`);
		} finally {
			setSubmitting(false);
		}
    };

    return (
        <div className="col-md-8 col-lg-5 mx-auto">
            <div className="card card-outline shadow-sm">
                <div className="card-body p-4">
                    <h1 className="h3 mb-4">📝 회원가입</h1>
                    <p className="mb-4">회원가입에 필요한 정보를 입력하세요</p>
                    <hr />
                    <form onSubmit={handleRegister}>
                        <div className="mb-3">
                            {/* htmlFor가 뭔지 몰라서 적절히 수정 부탁 */}
                            <label htmlFor="register-email" className="form-label">이메일</label>
                            <input
                                id="register-email"
                                name="email"
                                type="text"
                                className="form-control"
                                placeholder="이메일을 입력하세요"
                                value={email}
                                onChange={handleEmailChange}
                            />
                        </div>
                        <div className="mb-3">
                            <label htmlFor="register-password" className="form-label">비밀번호</label>
                            <input
                                id="register-password"
                                name="password"
                                type="password"
                                className="form-control"
                                placeholder="비밀번호를 입력하세요"
                                value={password}
                                onChange={handlePasswordChange}
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="register-nickname" className="form-label">닉네임</label>
                            <input
                                id="register-nickname"
                                name="nickname"
                                type="text"
                                className="form-control"
                                placeholder="닉네임을 입력하세요"
                                value={nickname}
                                onChange={handleNicknameChange}
                            />
                        </div>
                        <div className="d-flex gap-2 justify-content-end">
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? "가입 요청 중…" : "📝 회원가입"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <dialog
				ref={noticeDialog}
				aria-labelledby="notice-text"
				className="rounded-3 shadow p-3 text-center m-auto"
				style={{
					width: 340,
					maxWidth: "calc(100vw - 32px)",
					border: "1px solid #7cc8c6",
				}}
				onClose={() => {
					if (notice.done) navigate("/auth/login", { replace: true });
				}}
			>
				<p id="notice-text" className="mb-3" style={{ whiteSpace: "pre-line" }}>
					{notice.text}
				</p>
				<button
					type="button"
					className="btn btn-primary btn-sm"
					onClick={() => noticeDialog.current?.close()}
				>
					확인
				</button>
			</dialog>
        </div>
    );
}