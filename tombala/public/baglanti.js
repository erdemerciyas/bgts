export async function api(url, body) {
  const ac = new AbortController(),
    timer = setTimeout(() => ac.abort(), url === './api/code' ? 35000 : 10000);
  try {
    const response = await fetch(url, {
      signal: ac.signal,
      cache: 'no-store',
      ...(body === undefined
        ? {}
        : {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'X-BGTS': '1' },
            body: JSON.stringify(body),
          }),
    });
    const data = await response.json();
    if (!response.ok)
      throw Object.assign(new Error(data.error || 'İstek tamamlanamadı.'), {
        status: response.status,
      });
    return data;
  } catch (e) {
    if (e.status) throw e;
    throw Error('Bağlantı kurulamadı. Lütfen tekrar dene.');
  } finally {
    clearTimeout(timer);
  }
}
export function connect(update, status, expired) {
  let live, retry, watch;
  function open() {
    clearTimeout(retry);
    clearTimeout(watch);
    live?.close();
    status(false);
    live = new EventSource('./api/live');
    const pulse = () => {
      clearTimeout(watch);
      watch = setTimeout(lost, 30000);
    };
    async function lost() {
      clearTimeout(watch);
      live.close();
      status(false);
      try {
        if (!(await api('./api/me')).me) return expired();
      } catch {}
      retry = setTimeout(open, 2000);
    }
    pulse();
    live.onmessage = (e) => {
      pulse();
      const data = JSON.parse(e.data);
      status(true, data.failure);
      update(data);
    };
    live.onerror = lost;
  }
  open();
}
