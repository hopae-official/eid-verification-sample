document.addEventListener("DOMContentLoaded", function () {
  console.log("eID Verification Demo Client loaded");

  // eID 앱과 시뮬레이션을 위한 코드
  // 실제 구현에서는 이 부분이 더 복잡할 수 있습니다

  // eID 앱을 시뮬레이션하기 위한 테스트 함수
  window.simulateEIDAuth = function (sessionId) {
    // 여기서는 가상의 인증 프로세스를 시뮬레이션합니다
    console.log("Simulating eID authentication for session:", sessionId);

    // 시뮬레이션을 위해 eID API 서버에 직접 인증 요청을 보냅니다
    // 실제로는 이 부분이 eID 앱에서 처리됩니다
    fetch("http://localhost:3002/api/auth/authenticate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId: sessionId,
        userId: "user-001", // 테스트용 사용자 ID
        userCredentials: {
          // 인증 자격 증명
          pin: "1234",
          deviceId: "virtual-device-001",
        },
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("eID authentication result:", data);
        if (data.status === "success" && data.redirectUrl) {
          // 인증 성공 시 리디렉션
          window.location.href = data.redirectUrl;
        }
      })
      .catch((error) => {
        console.error("Error during eID authentication simulation:", error);
      });
  };
});
