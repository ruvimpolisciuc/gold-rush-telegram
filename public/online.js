export function createGameApi(initData) {
  return async function request(payload) {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(window.location.origin === 'https://ruvimpolisciuc.github.io'
          ? 'https://gold-rush-api.varum-my.workers.dev/api/game'
          : '/api/game', {
          method: 'POST',
          headers: { Authorization: 'Telegram ' + initData, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          cache: 'no-store',
          keepalive: payload.type === "tapMinute",
          signal: AbortSignal.timeout(6500)
        });
        if (response.status >= 500) throw new Error('Сервер временно недоступен.');
        const data = await response.json();
        if (response.ok) return data;
        throw Object.assign(new Error(data.error || 'Операция отклонена.'), { status: response.status });
      } catch (error) {
        if (error.status) throw error;
        if (attempt >= 1) throw new Error('Связь с сервером прервалась. Попробуй ещё раз.');
      }
    }
  };
}
