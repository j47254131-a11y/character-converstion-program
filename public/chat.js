<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>인물과 대화하는 교실</title>
  <link rel="stylesheet" href="/style.css">
  <link href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: linear-gradient(135deg, #e8f3ff 0%, #fff9e6 100%);
      color: #2b3a67;
      font-family: 'Noto Sans KR', sans-serif;
    }

    .chat-container {
      max-width: 820px;
      margin: 24px auto;
      padding: 16px;
    }

    /* 상단 인물 소개 카드 */
    .chat-header {
      background: #ffffff;
      padding: 24px 28px;
      border-radius: 26px;
      text-align: center;
      border: 3px solid #ffe39f;
      box-shadow: 0 10px 25px rgba(43, 58, 103, 0.07);
      position: relative;
    }

    .header-avatar-badge {
      width: 68px;
      height: 68px;
      margin: 0 auto 10px;
      border-radius: 50%;
      background: #fff3cc;
      border: 3px solid #ffd166;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.15);
    }

    .chat-header h1 {
      font-family: 'Jua', sans-serif;
      font-size: clamp(24px, 4vw, 32px);
      color: #2b3a67;
      margin: 0 0 10px;
    }

    .chat-header p {
      margin: 6px 0;
      color: #5c6b82;
      font-size: 14.5px;
      line-height: 1.6;
      word-break: keep-all;
    }

    .chat-guide-pill {
      display: inline-block;
      margin-top: 8px;
      padding: 6px 16px;
      border-radius: 999px;
      background: #eef4ff;
      color: #4f6ef7;
      font-family: 'Jua', sans-serif;
      font-size: 15px;
    }

    /* 대화창 영역 */
    .chat-box {
      height: 460px;
      overflow-y: auto;
      background: #ffffff;
      margin-top: 18px;
      padding: 22px;
      border-radius: 26px;
      border: 3px solid #cfe4ff;
      box-shadow: 0 10px 25px rgba(43, 58, 103, 0.07);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* 캐릭터 + 말풍선 한 줄 묶음 */
    .message-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
    }

    .message-row.student-row {
      flex-direction: row-reverse;
    }

    /* 말풍선 앞 동그라미 캐릭터 아바타 */
    .msg-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
      margin-top: 2px;
    }

    .character-row .msg-avatar {
      background: #fff3cc;
      border: 2.5px solid #ffd166;
    }

    .student-row .msg-avatar {
      background: #dff0ff;
      border: 2.5px solid #7cc0ff;
    }

    /* 말풍선 본체 */
    .chat-message {
      max-width: 76%;
      padding: 14px 18px;
      border-radius: 22px;
      line-height: 1.65;
      font-size: 15.5px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
    }

    .character-message {
      align-self: flex-start;
      background: #f3f7ff;
      border: 2px solid #dbe7ff;
      color: #263247;
      border-top-left-radius: 6px; /* 말풍선 꼬리 느낌 */
    }

    .student-message {
      align-self: flex-end;
      background: #4f6ef7;
      color: #ffffff;
      border-top-right-radius: 6px; /* 말풍선 꼬리 느낌 */
    }

    .message-sender {
      font-family: 'Jua', sans-serif;
      font-size: 14px;
      margin-bottom: 5px;
      letter-spacing: 0.3px;
    }

    .character-message .message-sender {
      color: #4f6ef7;
    }

    .student-message .message-sender {
      color: #dbe7ff;
      text-align: right;
    }

    /* 하단 질문 입력창 */
    .chat-form {
      display: flex;
      gap: 12px;
      margin-top: 16px;
      background: #ffffff;
      padding: 14px;
      border-radius: 22px;
      border: 3px solid #cfe4ff;
      box-shadow: 0 8px 20px rgba(43, 58, 103, 0.06);
      align-items: center;
    }

    .chat-form textarea {
      flex: 1;
      min-width: 0;
      min-height: 54px;
      max-height: 120px;
      resize: none;
      padding: 14px 16px;
      border: 2px solid #e2e8f0;
      border-radius: 16px;
      font-size: 15.5px;
      font-family: inherit;
      background: #f8fafc;
    }

    .chat-form textarea:focus {
      outline: none;
      border-color: #4f6ef7;
      background: #ffffff;
    }

    .send-button {
      width: auto !important;
      flex-shrink: 0;
      padding: 15px 24px;
      border: none;
      border-radius: 16px;
      background: #f59e0b;
      box-shadow: 0 4px 0 #d97706;
      color: white;
      font-family: 'Jua', sans-serif;
      font-size: 19px;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.1s ease;
    }

    .send-button:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #d97706;
    }

    .send-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .chat-notice {
      text-align: center;
      color: #64748b;
      font-family: 'Jua', sans-serif;
      font-size: 15px;
      margin-
