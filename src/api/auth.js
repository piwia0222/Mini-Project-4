const TOKEN_KEY = "accessToken";

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY)?.trim() || null;
export const setAccessToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearAccessToken = () => localStorage.removeItem(TOKEN_KEY);
export const isLoggedIn = () => !!getAccessToken();

// 토큰(JWT)의 사용자 정보가 owner와 일치하는지 확인 (버튼 표시용, 실제 권한 검사는 서버 담당)
export const isOwner = (owner) => {
  const token = getAccessToken();
  if (!token || !owner) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    const claims = [payload.sub, payload.userId, payload.email]
      .filter((value) => value != null)
      .map(String);
    return claims.includes(String(owner.id)) || claims.includes(owner.email);
  } catch {
    return false;
  }
};

// fetch headers에 펼쳐서 사용: headers: { "Content-Type": "application/json", ...authHeaders() }
export const authHeaders = () => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
