const TOKEN_KEY = "accessToken";
const NICKNAME_KEY = "nickname";

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY)?.trim() || null;
export const setAccessToken = (token, nickname) => {
  localStorage.setItem(TOKEN_KEY, token);
  if (nickname) localStorage.setItem(NICKNAME_KEY, nickname);
  else localStorage.removeItem(NICKNAME_KEY); // 이전 사용자의 닉네임이 남지 않도록 삭제
};
export const clearAccessToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(NICKNAME_KEY);
};
export const isLoggedIn = () => !!getAccessToken();

// 토큰(JWT)의 payload 읽기. 토큰이 없거나 형식이 잘못되면 null
const getPayload = () => {
  try {
    const part = getAccessToken().split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(part), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)); // 한글 claim 깨짐 방지
  } catch {
    return null;
  }
};

// 화면에 표시할 이름: 로그인 때 저장한 닉네임, 없으면 이메일(sub)의 @ 앞부분
export const getUserName = () =>
  localStorage.getItem(NICKNAME_KEY) || getPayload()?.sub?.split("@")[0] || null;

// 토큰(JWT)의 사용자 정보가 owner와 일치하는지 확인 (버튼 표시용, 실제 권한 검사는 서버 담당)
export const isOwner = (owner) => {
  const payload = getPayload();
  if (!payload || !owner) return false;
  const claims = [payload.sub, payload.userId, payload.email]
    .filter((value) => value != null)
    .map(String);
  return claims.includes(String(owner.id)) || claims.includes(owner.email);
};

// fetch headers에 펼쳐서 사용: headers: { "Content-Type": "application/json", ...authHeaders() }
export const authHeaders = () => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
