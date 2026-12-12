
const { supabaseFetch } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST 요청만 허용됩니다."
    });
  }

  try {
    const { roomCode } = req.body || {};

    if (
      typeof roomCode !== "string" ||
      !/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)
    ) {
      return res.status(400).json({
        error: "방 코드를 올바르게 입력해 주세요."
      });
    }

    const character = await supabaseFetch(
      "rpc/join_room",
      {
        method: "POST",
        body: JSON.stringify({
          p_room_code: roomCode
        })
      }
    );

    if (!character || typeof character !== "object") {
      return res.status(404).json({
        error: "해당 방을 찾을 수 없습니다."
      });
    }

    return res.status(200).json({
      success: true,
      character
    });

  } catch (error) {
    console.error("Join room error:", error);

    return res.status(404).json({
      error: "대화방을 찾을 수 없습니다. 방 코드를 확인해 주세요."
    });
  }
};
