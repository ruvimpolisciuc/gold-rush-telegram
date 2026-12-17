export function createGameApi(initData, testMode=false, onBlocked) {
  // The economy-29 wire format is unchanged; keep compatible with the previous Worker during rollout.
  let resetEpoch4918=0;
  return async function request(payload) {
    if(!testMode&&payload.type==='sync')payload={...payload,mine4925:true};
    if(resetEpoch4918&&payload.requestId)payload={...payload,resetEpoch4918:payload.resetEpoch4918??resetEpoch4918};
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(window.location.origin === 'https://ruvimpolisciuc.github.io'
          ? 'https://gold-rush-api.varum-my.workers.dev/api/game'
          : '/api/game', {
          method: 'POST',
          headers: { Authorization: 'Telegram ' + initData, 'Content-Type': 'application/json' },
          body: JSON.stringify({...(testMode?{type:'developer4920',action:payload}:payload),economy:29,client:4920}),
          cache: 'no-store',
          keepalive: payload.type === "tapMinute",
          signal: AbortSignal.timeout(6500)
        });
        if (response.status >= 500) throw new Error('Сервер временно недоступен.');
        const data = await response.json();
        if (response.ok) {
          if(data.state?.economy!==29 || (payload.type==='sync' && data.state.resetVersion!==490)) throw Object.assign(new Error('Обновление сервера. Открой игру через минуту.'),{status:409});
          if(!!data.state.testMode!==testMode)throw Object.assign(Error('Профиль не совпадает. Перезапусти игру.'),{status:409});
          if(data.playerId&&data.state)resetEpoch4918=data.state.resetEpoch4918||0;
          return data;
        }
        const error=Object.assign(new Error(data.error || 'Операция отклонена.'), { status: response.status });
        if(response.status===403&&/^Аккаунт заблокирован(?:[.:]|$)/.test(error.message))onBlocked?.(error);
        throw error;
      } catch (error) {
        if (error.status) throw error;
        if (attempt >= 1) throw new Error('Связь с сервером прервалась. Попробуй ещё раз.');
      }
    }
  };
}
