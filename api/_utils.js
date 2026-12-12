
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY;

// Supabase 연결 설정 확인
function getSupabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Supabase 환경변수가 설정되지 않았습니다.");
  }

  return {
    url: SUPABASE_URL.replace(/\/+$/, ""),
    key: SUPABASE_PUBLISHABLE_KEY,
  };
}

// Supabase REST API 요청
async function supabaseFetch(path, options = {}) {
  const config = getSupabaseConfig();

  const response = await fetch(
    `${config.url}/rest/v1/${path}`,
    {
      ...options,
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const responseText = await response.text();

  let data = null;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = responseText;
  }

  if (!response.ok) {
    throw new Error(
      `Supabase 요청 실패 (${response.status}): ${
        typeof data === "string"
          ? data
          : JSON.stringify(data)
      }`
    );
  }

  return data;
}

module.exports = {
  getSupabaseConfig,
  supabaseFetch,
};
