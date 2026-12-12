
const {
  sendJson,
  requirePost,
  supabaseRequest,
} = require("./_utils");

module.exports = async function handler(req, res) {
  if (!requirePost(req, res)) return;

  try {
    const roomCode = String(req.body?.roomCode || "")
      .trim()
      .toUpperCase();

    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)) {
      return sendJson(res, 400, {
        error: "올바른 6자리 방 코드를 입력해 주세요.",
      });
    }

    const rooms = await supabaseRequest(
      `rooms?room_code=eq.${encodeURIComponent(roomCode)}&select=room_code,character`
    );

    if (!rooms || rooms.length === 0) {
      return sendJson(res, 404, {
        error: "해당 방을 찾을 수 없습니다. 방 코드를 확인해 주세요.",
      });
    }

    return sendJson(res, 200, {
      success: true,
      roomCode: rooms[0].room_code,
      character: rooms[0].character,
    });
  } catch (error) {
    console.error(error);

    return sendJson(res, 500, {
      error: "대화방 입장 중 오류가 발생했습니다.",
    });
  }
};
